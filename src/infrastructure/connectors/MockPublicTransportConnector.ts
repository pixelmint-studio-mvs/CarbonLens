import type { Consent } from '../../domain/models/Consent';
import type { DataConnector, ConnectorStatus, ConnectorRawData } from '../../domain/ports/DataConnector';
import { demoProfileStore } from '../demo/DemoProfiles';

export class MockPublicTransportConnector implements DataConnector {
  private connectorId = 'mock_metro_transit';
  
  getConnectorId(): string {
    return this.connectorId;
  }

  async checkStatus(): Promise<ConnectorStatus> {
    return 'ONLINE';
  }

  async fetchData(_consent: Consent): Promise<ConnectorRawData[]> {
    await new Promise(resolve => setTimeout(resolve, 800));

    const profile = demoProfileStore.getProfile();
    const now = new Date();
    const records: ConnectorRawData[] = [];

    let monthCount: number;
    let systems: string[];
    let journeyRanges: Record<string, [number, number]>; // [min, max] per system
    let distancePerTrip: Record<string, [number, number]>;

    switch (profile) {
      case 'sustainable_commuter':
        monthCount = 6;
        systems = ['Metro', 'Bus', 'Suburban Rail'];
        journeyRanges = { Metro: [20, 30], Bus: [12, 22], 'Suburban Rail': [6, 14] };
        distancePerTrip = { Metro: [12, 20], Bus: [5, 12], 'Suburban Rail': [15, 35] };
        break;

      case 'high_vehicle':
        monthCount = 6;
        systems = ['Metro']; // Rarely uses public transport
        journeyRanges = { Metro: [2, 6] };
        distancePerTrip = { Metro: [8, 14] };
        break;

      case 'high_household':
        monthCount = 6;
        systems = ['Metro', 'Bus'];
        journeyRanges = { Metro: [8, 14], Bus: [4, 10] };
        distancePerTrip = { Metro: [10, 16], Bus: [4, 10] };
        break;

      case 'low_impact':
        monthCount = 6;
        systems = ['Metro', 'Bus'];
        journeyRanges = { Metro: [18, 28], Bus: [10, 20] };
        distancePerTrip = { Metro: [10, 18], Bus: [5, 12] };
        break;

      default:
        monthCount = 6;
        systems = ['Metro', 'Bus'];
        journeyRanges = { Metro: [14, 24], Bus: [6, 18] };
        distancePerTrip = { Metro: [12, 18], Bus: [5, 13] };
        break;
    }

    for (let i = 0; i < monthCount; i++) {
      for (const system of systems) {
        const periodEnd = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const periodStart = new Date(now.getFullYear(), now.getMonth() - i - 1, 1);

        const range = journeyRanges[system];
        const journeys = Math.floor(range[0] + Math.random() * (range[1] - range[0]));
        const dRange = distancePerTrip[system];
        const avgDist = dRange[0] + Math.random() * (dRange[1] - dRange[0]);
        const totalKm = Math.round(journeys * avgDist);

        records.push({
          id: `transit-${system.toLowerCase().replace(' ', '-')}-${i}-${Math.random().toString(36).substring(2, 8)}`,
          timestamp: periodEnd,
          sourceId: this.connectorId,
          category: 'PUBLIC_TRANSPORT',
          rawData: {
            transitSystem: system,
            journeys,
            totalDistanceKm: totalKm,
            periodStart,
            periodEnd,
          }
        });
      }
    }

    return records;
  }

  async disconnect(_consent: Consent): Promise<void> {}
}

import type { Consent } from '../../domain/models/Consent';
import type { DataConnector, ConnectorStatus, ConnectorRawData } from '../../domain/ports/DataConnector';
import { demoProfileStore } from '../demo/DemoProfiles';

export class MockElectricityConnector implements DataConnector {
  private connectorId = 'mock_electricity_board';

  getConnectorId(): string {
    return this.connectorId;
  }

  async checkStatus(): Promise<ConnectorStatus> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return 'ONLINE';
  }

  async fetchData(_consent: Consent, dateRange?: { start: Date; end: Date }): Promise<ConnectorRawData[]> {
    await new Promise(resolve => setTimeout(resolve, 1200));

    const profile = demoProfileStore.getProfile();
    const now = new Date();
    const records: ConnectorRawData[] = [];

    // Profile-specific consumption ranges
    let monthCount: number;
    let baseKwhFn: (month: number) => number;

    switch (profile) {
      case 'high_household':
        monthCount = 12;
        // High consumption: 600-900 kWh with summer peaks
        baseKwhFn = (m) => {
          const isSummer = m >= 3 && m <= 8;
          return isSummer ? 750 + Math.floor(Math.random() * 150) : 550 + Math.floor(Math.random() * 120);
        };
        break;

      case 'low_impact':
        monthCount = 6; // fewer records
        // Low consumption: 80-160 kWh
        baseKwhFn = () => 80 + Math.floor(Math.random() * 80);
        break;

      case 'sustainable_commuter':
        monthCount = 12;
        // Moderate-low: 150-280 kWh (EV charging adds a bit)
        baseKwhFn = () => 150 + Math.floor(Math.random() * 130);
        break;

      case 'high_vehicle':
      default:
        monthCount = 12;
        // Moderate: 250-400 kWh
        baseKwhFn = (m) => {
          const isSummer = m >= 3 && m <= 8;
          return isSummer ? 320 + Math.floor(Math.random() * 80) : 220 + Math.floor(Math.random() * 60);
        };
        break;
    }

    for (let i = 0; i < monthCount; i++) {
      const end = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(now.getFullYear(), now.getMonth() - i - 1, 1);

      if (dateRange && (end < dateRange.start || start > dateRange.end)) continue;

      records.push({
        id: `elec-rec-${i}-${Math.random().toString(36).substring(2, 8)}`,
        timestamp: end,
        sourceId: this.connectorId,
        category: 'ELECTRICITY',
        rawData: {
          billingPeriodStart: start,
          billingPeriodEnd: end,
          consumptionKwh: baseKwhFn(end.getMonth()),
          meterCategory: 'DOMESTIC',
        }
      });
    }

    return records;
  }

  async disconnect(_consent: Consent): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
  }
}

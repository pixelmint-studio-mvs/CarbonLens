import type { Consent } from '../../domain/models/Consent';
import type { DataConnector, ConnectorStatus, ConnectorRawData } from '../../domain/ports/DataConnector';
import { demoProfileStore } from '../demo/DemoProfiles';

export class MockLPGConnector implements DataConnector {
  private connectorId = 'mock_lpg_provider';
  
  getConnectorId(): string {
    return this.connectorId;
  }

  async checkStatus(): Promise<ConnectorStatus> {
    return 'ONLINE';
  }

  async fetchData(_consent: Consent): Promise<ConnectorRawData[]> {
    await new Promise(resolve => setTimeout(resolve, 700));

    const profile = demoProfileStore.getProfile();
    const now = new Date();
    const records: ConnectorRawData[] = [];

    let deliveryCount: number;
    let intervalDays: number;

    switch (profile) {
      case 'high_household':
        deliveryCount = 10; // More frequent
        intervalDays = 35;
        break;
      case 'low_impact':
        deliveryCount = 3; // Infrequent
        intervalDays = 75;
        break;
      case 'sustainable_commuter':
        deliveryCount = 6;
        intervalDays = 50;
        break;
      case 'high_vehicle':
      default:
        deliveryCount = 8;
        intervalDays = 45;
        break;
    }

    for (let i = 0; i < deliveryCount; i++) {
      const daysAgo = i * intervalDays + Math.floor(Math.random() * 10);
      const deliveryDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

      records.push({
        id: `lpg-rec-${i}-${Math.random().toString(36).substring(2, 8)}`,
        timestamp: deliveryDate,
        sourceId: this.connectorId,
        category: 'LPG',
        rawData: {
          cylinderType: 'DOMESTIC_14_2KG',
          quantityKg: 14.2,
          deliveryDate,
        }
      });
    }

    return records;
  }

  async disconnect(_consent: Consent): Promise<void> {}
}

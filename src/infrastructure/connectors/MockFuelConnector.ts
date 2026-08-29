import type { Consent } from '../../domain/models/Consent';
import type { DataConnector, ConnectorStatus, ConnectorRawData } from '../../domain/ports/DataConnector';
import { demoProfileStore } from '../demo/DemoProfiles';

export class MockFuelConnector implements DataConnector {
  private connectorId = 'mock_fuel_station';
  
  getConnectorId(): string {
    return this.connectorId;
  }

  async checkStatus(): Promise<ConnectorStatus> {
    return 'ONLINE';
  }

  async fetchData(_consent: Consent): Promise<ConnectorRawData[]> {
    await new Promise(resolve => setTimeout(resolve, 600));

    const profile = demoProfileStore.getProfile();
    const now = new Date();
    const records: ConnectorRawData[] = [];

    // low_impact: no fuel records at all
    if (profile === 'low_impact') {
      return [];
    }

    let transactionCount: number;
    let quantityRange: [number, number]; // [min, max] liters
    let fuelWeights: string[];

    switch (profile) {
      case 'high_vehicle':
        transactionCount = 30; // Very frequent
        quantityRange = [15, 40];
        fuelWeights = ['PETROL', 'PETROL', 'PETROL', 'PETROL', 'DIESEL'];
        break;
      case 'sustainable_commuter':
        transactionCount = 4; // Rare — only occasional car rental/travel
        quantityRange = [5, 15];
        fuelWeights = ['PETROL'];
        break;
      case 'high_household':
        transactionCount = 16; // Moderate
        quantityRange = [10, 25];
        fuelWeights = ['PETROL', 'PETROL', 'DIESEL'];
        break;
      default:
        transactionCount = 24;
        quantityRange = [8, 28];
        fuelWeights = ['PETROL', 'PETROL', 'PETROL', 'DIESEL'];
        break;
    }

    for (let i = 0; i < transactionCount; i++) {
      const daysAgo = Math.floor(i * (180 / transactionCount) + Math.random() * 5);
      const purchaseDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const fuelType = fuelWeights[Math.floor(Math.random() * fuelWeights.length)];
      const quantity = Math.round((quantityRange[0] + Math.random() * (quantityRange[1] - quantityRange[0])) * 10) / 10;

      records.push({
        id: `fuel-rec-${i}-${Math.random().toString(36).substring(2, 8)}`,
        timestamp: purchaseDate,
        sourceId: this.connectorId,
        category: 'FUEL',
        rawData: {
          fuelType,
          quantityLiters: quantity,
          purchaseDate,
        }
      });
    }

    return records;
  }

  async disconnect(_consent: Consent): Promise<void> {}
}

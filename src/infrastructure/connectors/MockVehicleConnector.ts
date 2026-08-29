import type { Consent } from '../../domain/models/Consent';
import type { DataConnector, ConnectorStatus, ConnectorRawData } from '../../domain/ports/DataConnector';
import { demoProfileStore } from '../demo/DemoProfiles';

export class MockVehicleConnector implements DataConnector {
  private connectorId = 'mock_parivahan_vehicle';
  
  getConnectorId(): string {
    return this.connectorId;
  }

  async checkStatus(): Promise<ConnectorStatus> {
    await new Promise(resolve => setTimeout(resolve, 150));
    return 'ONLINE';
  }

  async fetchData(_consent: Consent): Promise<ConnectorRawData[]> {
    await new Promise(resolve => setTimeout(resolve, 900));

    const profile = demoProfileStore.getProfile();
    const now = new Date();

    switch (profile) {
      case 'high_vehicle': {
        // 2 petrol vehicles — car + two-wheeler
        const pucExpiringSoon = new Date(now.getFullYear(), now.getMonth() + 1, 15); // ~6 weeks out
        return [
          {
            id: `veh-rec-${Math.random().toString(36).substring(2, 8)}`,
            timestamp: now,
            sourceId: this.connectorId,
            category: 'VEHICLE',
            rawData: {
              vehicleCategory: 'CAR',
              fuelType: 'PETROL',
              registrationState: 'MH',
              pucValidUntil: new Date(now.getFullYear(), 11, 31), // Dec 2026
              fitnessValidUntil: new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()),
            }
          },
          {
            id: `veh-rec-${Math.random().toString(36).substring(2, 8)}`,
            timestamp: now,
            sourceId: this.connectorId,
            category: 'VEHICLE',
            rawData: {
              vehicleCategory: '2W',
              fuelType: 'PETROL',
              registrationState: 'MH',
              pucValidUntil: pucExpiringSoon, // Expiring soon
            }
          },
        ];
      }

      case 'sustainable_commuter': {
        // 1 electric two-wheeler only
        return [
          {
            id: `veh-rec-${Math.random().toString(36).substring(2, 8)}`,
            timestamp: now,
            sourceId: this.connectorId,
            category: 'VEHICLE',
            rawData: {
              vehicleCategory: '2W',
              fuelType: 'ELECTRIC',
              registrationState: 'KA',
              // Electric vehicles — PUC not applicable
            }
          },
        ];
      }

      case 'high_household': {
        // 1 petrol car, moderate usage
        return [
          {
            id: `veh-rec-${Math.random().toString(36).substring(2, 8)}`,
            timestamp: now,
            sourceId: this.connectorId,
            category: 'VEHICLE',
            rawData: {
              vehicleCategory: 'CAR',
              fuelType: 'PETROL',
              registrationState: 'DL',
              pucValidUntil: new Date(now.getFullYear() + 1, 0, 15), // Jan next year
              fitnessValidUntil: new Date(now.getFullYear() + 2, now.getMonth(), now.getDate()),
            }
          },
        ];
      }

      case 'low_impact':
        // No personal vehicle — return empty array
        return [];

      default: {
        // Default: 2 vehicles (petrol car + electric two-wheeler)
        return [
          {
            id: `veh-rec-${Math.random().toString(36).substring(2, 8)}`,
            timestamp: now,
            sourceId: this.connectorId,
            category: 'VEHICLE',
            rawData: {
              vehicleCategory: 'CAR',
              fuelType: 'PETROL',
              registrationState: 'MH',
              pucValidUntil: new Date(now.getFullYear(), 11, 31),
              fitnessValidUntil: new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()),
            }
          },
          {
            id: `veh-rec-${Math.random().toString(36).substring(2, 8)}`,
            timestamp: now,
            sourceId: this.connectorId,
            category: 'VEHICLE',
            rawData: {
              vehicleCategory: '2W',
              fuelType: 'ELECTRIC',
              registrationState: 'MH',
            }
          },
        ];
      }
    }
  }

  async disconnect(_consent: Consent): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 200));
  }
}

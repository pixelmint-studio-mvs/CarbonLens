import type { DataConnector } from '../../domain/ports/DataConnector';
import { MockElectricityConnector } from './MockElectricityConnector';
import { MockVehicleConnector } from './MockVehicleConnector';
import { MockLPGConnector } from './MockLPGConnector';
import { MockFuelConnector } from './MockFuelConnector';
import { MockPublicTransportConnector } from './MockPublicTransportConnector';

export class ConnectorRegistry {
  private connectors: Map<string, DataConnector> = new Map();

  constructor() {
    this.registerConnector(new MockElectricityConnector());
    this.registerConnector(new MockVehicleConnector());
    this.registerConnector(new MockLPGConnector());
    this.registerConnector(new MockFuelConnector());
    this.registerConnector(new MockPublicTransportConnector());
  }

  registerConnector(connector: DataConnector) {
    this.connectors.set(connector.getConnectorId(), connector);
  }

  getConnector(sourceId: string): DataConnector | undefined {
    return this.connectors.get(sourceId);
  }

  getAllConnectors(): DataConnector[] {
    return Array.from(this.connectors.values());
  }
}

export const connectorRegistry = new ConnectorRegistry();

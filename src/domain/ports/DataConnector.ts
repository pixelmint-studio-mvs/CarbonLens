import type { Consent } from '../models/Consent';

export type ConnectorStatus = 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';

// --- Typed Errors ---
export class ConnectorError extends Error {
  constructor(message: string, public readonly sourceId: string) {
    super(message);
    this.name = 'ConnectorError';
  }
}

export class ConnectorAuthorizationError extends ConnectorError {
  constructor(message: string, sourceId: string) {
    super(message, sourceId);
    this.name = 'ConnectorAuthorizationError';
  }
}

export class ConnectorUnavailableError extends ConnectorError {
  constructor(message: string, sourceId: string) {
    super(message, sourceId);
    this.name = 'ConnectorUnavailableError';
  }
}

export class ConnectorDataError extends ConnectorError {
  constructor(message: string, sourceId: string) {
    super(message, sourceId);
    this.name = 'ConnectorDataError';
  }
}

// --- Raw Data Models ---
export interface BaseRawEnvironmentalData {
  id: string;
  timestamp: Date;
  sourceId: string;
  category: string;
  consentId: string; // Stamped by DataConnectorService
  fetchedAt: Date;   // Stamped by DataConnectorService
}

export interface ElectricityRecord extends BaseRawEnvironmentalData {
  category: 'ELECTRICITY';
  rawData: {
    billingPeriodStart: Date;
    billingPeriodEnd: Date;
    consumptionKwh: number;
    meterCategory: string;
  };
}

export interface VehicleRecord extends BaseRawEnvironmentalData {
  category: 'VEHICLE';
  rawData: {
    vehicleCategory: string;
    fuelType: string;
    registrationState: string;
    pucValidUntil?: Date;
    fitnessValidUntil?: Date;
  };
}

export interface LPGRecord extends BaseRawEnvironmentalData {
  category: 'LPG';
  rawData: {
    cylinderType: string;
    quantityKg: number;
    deliveryDate: Date;
  };
}

export interface FuelRecord extends BaseRawEnvironmentalData {
  category: 'FUEL';
  rawData: {
    fuelType: string;
    quantityLiters: number;
    purchaseDate: Date;
  };
}

export interface PublicTransportRecord extends BaseRawEnvironmentalData {
  category: 'PUBLIC_TRANSPORT';
  rawData: {
    transitSystem: string;
    journeys: number;
    totalDistanceKm?: number;
    periodStart: Date;
    periodEnd: Date;
  };
}

// Discriminated union for type safety
export type RawEnvironmentalData = 
  | ElectricityRecord 
  | VehicleRecord 
  | LPGRecord 
  | FuelRecord 
  | PublicTransportRecord;

export type ConnectorRawData = Omit<RawEnvironmentalData, 'consentId' | 'fetchedAt'>;

/**
 * Data Connector Architecture interface.
 * Standardizes mock connectors, manual inputs, document uploads, and future API integrations.
 */
export interface DataConnector {
  /**
   * The unique identifier for this data source (e.g. 'mock_electricity_board')
   */
  getConnectorId(): string;

  /**
   * Check if the connector is currently operational.
   */
  checkStatus(): Promise<ConnectorStatus>;

  /**
   * Fetch raw data from the source. Authorization has already been verified
   * by the DataConnectorService before this is called.
   */
  fetchData(consent: Consent, dateRange?: { start: Date; end: Date }): Promise<ConnectorRawData[]>;

  /**
   * Disconnect access for a given connection/consent.
   */
  disconnect(consent: Consent): Promise<void>;
}

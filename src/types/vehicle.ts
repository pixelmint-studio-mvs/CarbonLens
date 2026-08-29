// ─── Vehicle & Parivahan Types ───────────────────────────────

export type FuelType = 'petrol' | 'diesel' | 'cng' | 'electric' | 'hybrid';
export type VehicleType = 'car' | 'motorcycle' | 'auto_rickshaw' | 'bus' | 'truck';
export type ComplianceStatus = 'valid' | 'expired' | 'not_available';

export interface PUCRecord {
  status: ComplianceStatus;
  lastVerification: string;
  expiry: string;
  complianceNote: string;
}

export interface FCRecord {
  status: ComplianceStatus;
  lastVerification: string;
  expiry: string;
}

export interface VehicleData {
  vehicleId: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  fuelType: FuelType;
  manufacturer: string;
  model: string;
  registrationYear: number;
  puc: PUCRecord;
  fc: FCRecord;
  estimatedMonthlyDistance: number;  // km
  estimatedFuelConsumption: number;  // litres or kg per month
  source: string;
}

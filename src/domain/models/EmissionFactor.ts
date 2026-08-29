/**
 * Emission Factor Domain Model
 * 
 * Formal accredited specification for emission factors.
 * Every factor is traceable, versioned, and bound to geographic & temporal scopes.
 */

export type EmissionFactorCategory = 
  | 'ELECTRICITY' 
  | 'TRANSPORT' 
  | 'COOKING_GAS' 
  | 'WASTE' 
  | 'OTHER';

export interface EmissionFactor {
  /** Unique identifier (e.g. 'ef_india_grid_electricity_2023') */
  id: string;
  
  /** Primary category */
  category: EmissionFactorCategory;
  
  /** Specific activity subcategory (e.g. 'grid_electricity', 'petrol_car', 'domestic_lpg') */
  subcategory: string;
  
  /** Emission factor value in kg CO₂e per input unit */
  value: number;
  
  /** Input unit of measurement (e.g. 'kWh', 'km', 'kg', 'liter', 'passenger_km') */
  unit: string;
  
  /** Standard output unit (always 'kg CO₂e') */
  co2eUnit: 'kg CO₂e';
  
  /** Geographic boundary of validity (e.g. 'India', 'Tamil Nadu', 'Global') */
  geography: string;
  
  /** Accredited issuing body or reference (e.g. 'Central Electricity Authority (CEA)', 'IPCC Tier 1') */
  source: string;
  
  /** Version number or release tag (e.g. '2023.1', '2019 Refinement') */
  version: string;
  
  /** Start date from which this factor is legally or methodologically valid */
  effectiveDate: string;
  
  /** Optional end date if superseded */
  expirationDate?: string;
  
  /** Scientific description and calculation methodology */
  methodology: string;
}

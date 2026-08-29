// ─── Emission Factors Registry ───────────────────────────────
//
// First-class data structure for emission factors.
// Every factor is traceable: source, methodology, geography, effective date.
// These are prototype values based on publicly available Indian emission data.

import type { EmissionFactor } from '@/types/carbon';

export const EMISSION_FACTORS: EmissionFactor[] = [
  {
    id: 'ef_petrol_car_km',
    category: 'transport',
    activityType: 'car_travel',
    factor: 0.192,
    unit: 'km',
    co2eUnit: 'kg CO₂e',
    source: 'India GHG Program',
    sourceVersion: '2023',
    geography: 'India',
    effectiveDate: '2023-01-01',
    methodology: 'Well-to-wheel emission factor for petrol passenger car (average Indian fleet)',
    region: 'India',
    lastUpdated: '2023-01-01',
  },
  {
    id: 'ef_diesel_car_km',
    category: 'transport',
    activityType: 'car_travel_diesel',
    factor: 0.171,
    unit: 'km',
    co2eUnit: 'kg CO₂e',
    source: 'India GHG Program',
    sourceVersion: '2023',
    geography: 'India',
    effectiveDate: '2023-01-01',
    methodology: 'Well-to-wheel emission factor for diesel passenger car (average Indian fleet)',
    region: 'India',
    lastUpdated: '2023-01-01',
  },
  {
    id: 'ef_electricity_kwh',
    category: 'energy',
    activityType: 'electricity',
    factor: 0.82,
    unit: 'kWh',
    co2eUnit: 'kg CO₂e',
    source: 'Central Electricity Authority (CEA)',
    sourceVersion: '2023',
    geography: 'India',
    effectiveDate: '2023-01-01',
    methodology: 'CO₂ emission factor for Indian electricity grid (weighted average)',
    region: 'India',
    lastUpdated: '2023-12-01',
  },
  {
    id: 'ef_lpg_kg',
    category: 'energy',
    activityType: 'gas_consumption',
    factor: 2.98,
    unit: 'kg',
    co2eUnit: 'kg CO₂e',
    source: 'IPCC Emission Factor Database',
    sourceVersion: '2019',
    geography: 'Global',
    effectiveDate: '2019-01-01',
    methodology: 'Combustion emission factor for LPG (propane/butane mix)',
    region: 'Global',
    lastUpdated: '2019-01-01',
  },
  {
    id: 'ef_waste_kg',
    category: 'waste',
    activityType: 'general_waste',
    factor: 0.58,
    unit: 'kg',
    co2eUnit: 'kg CO₂e',
    source: 'IPCC Guidelines for National GHG Inventories',
    sourceVersion: '2006',
    geography: 'South Asia',
    effectiveDate: '2006-01-01',
    methodology: 'Mixed municipal solid waste disposal to landfill (methane conversion)',
    region: 'South Asia',
    lastUpdated: '2019-05-01',
  },
  {
    id: 'ef_public_transport_km',
    category: 'transport',
    activityType: 'public_transport',
    factor: 0.035,
    unit: 'km',
    co2eUnit: 'kg CO₂e',
    source: 'IEA Transport Statistics',
    sourceVersion: '2023',
    geography: 'India',
    effectiveDate: '2023-01-01',
    methodology: 'Average per-passenger-km emission for urban bus/metro in India',
    region: 'India',
    lastUpdated: '2023-06-01',
  },
];

/** Look up emission factor by activity type */
export function getEmissionFactor(activityType: string): EmissionFactor | undefined {
  return EMISSION_FACTORS.find((f) => f.activityType === activityType);
}

/** Look up emission factors by category */
export function getFactorsByCategory(category: string): EmissionFactor[] {
  return EMISSION_FACTORS.filter((f) => f.category === category);
}

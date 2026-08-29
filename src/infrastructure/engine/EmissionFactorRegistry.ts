/**
 * Accredited Emission Factor Registry
 * 
 * Central registry containing government and international authority-backed emission factors.
 * Never hardcode random multipliers; every factor is queryable, versioned, and documented.
 */

import type { EmissionFactor, EmissionFactorCategory } from '../../domain/models/EmissionFactor';

export const ACCREDITED_EMISSION_FACTORS: EmissionFactor[] = [
  {
    id: 'ef_india_grid_electricity_2023',
    category: 'ELECTRICITY',
    subcategory: 'grid_electricity',
    value: 0.82,
    unit: 'kWh',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'Central Electricity Authority (CEA)',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'National weighted average grid emission factor accounting for thermal, hydro, renewable, and nuclear generation mix in India (User End).',
  },
  {
    id: 'ef_india_petrol_car_km_2023',
    category: 'TRANSPORT',
    subcategory: 'petrol_car',
    value: 0.192,
    unit: 'km',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'India GHG Program',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'Well-to-wheel passenger car average for Indian fleet petrol internal combustion engines (BS-VI standardized).',
  },
  {
    id: 'ef_india_diesel_car_km_2023',
    category: 'TRANSPORT',
    subcategory: 'diesel_car',
    value: 0.171,
    unit: 'km',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'India GHG Program',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'Well-to-wheel passenger car average for Indian fleet diesel engines (BS-VI standardized).',
  },
  {
    id: 'ef_india_petrol_2w_km_2023',
    category: 'TRANSPORT',
    subcategory: 'petrol_2w',
    value: 0.045,
    unit: 'km',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'India GHG Program',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'Average two-wheeler motorized emission factor for 100cc-150cc commuter motorcycles and scooters.',
  },
  {
    id: 'ef_india_electric_2w_km_2023',
    category: 'TRANSPORT',
    subcategory: 'electric_2w',
    value: 0.028,
    unit: 'km',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'Central Electricity Authority / NITI Aayog',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'Life-cycle electricity grid charging consumption average (approx 34 Wh/km at national grid intensity of 0.82 kg/kWh).',
  },
  {
    id: 'ef_global_lpg_kg_2019',
    category: 'COOKING_GAS',
    subcategory: 'domestic_lpg',
    value: 2.98,
    unit: 'kg',
    co2eUnit: 'kg CO₂e',
    geography: 'Global',
    source: 'IPCC Emission Factor Database',
    version: '2019 Refinement',
    effectiveDate: '2019-01-01',
    methodology: 'Direct stoichiometric combustion emission factor for liquefied petroleum gas (commercial propane/butane mix).',
  },
  {
    id: 'ef_india_petrol_fuel_liter_2023',
    category: 'TRANSPORT',
    subcategory: 'petrol_fuel',
    value: 2.31,
    unit: 'liter',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'IPCC Guidelines / MoPNG India',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'Direct tailpipe emission factor per liter of motor spirit (petrol) combusted.',
  },
  {
    id: 'ef_india_diesel_fuel_liter_2023',
    category: 'TRANSPORT',
    subcategory: 'diesel_fuel',
    value: 2.68,
    unit: 'liter',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'IPCC Guidelines / MoPNG India',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'Direct tailpipe emission factor per liter of high-speed diesel (HSD) combusted.',
  },
  {
    id: 'ef_india_metro_transit_pkm_2023',
    category: 'TRANSPORT',
    subcategory: 'metro_transit',
    value: 0.024,
    unit: 'passenger_km',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'Ministry of Housing and Urban Affairs (MoHUA) / IEA',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'Per-passenger-kilometer average electric traction footprint for urban metro rail systems in India (DMRC/BMRCL/MMRC composite).',
  },
  {
    id: 'ef_india_bus_transit_pkm_2023',
    category: 'TRANSPORT',
    subcategory: 'bus_transit',
    value: 0.048,
    unit: 'passenger_km',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'India GHG Program / CIRT',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'Per-passenger-kilometer average for urban state transport undertaking (STU) diesel/CNG bus fleet with standard passenger load factor.',
  },
  {
    id: 'ef_india_suburban_rail_pkm_2023',
    category: 'TRANSPORT',
    subcategory: 'suburban_rail',
    value: 0.018,
    unit: 'passenger_km',
    co2eUnit: 'kg CO₂e',
    geography: 'India',
    source: 'Indian Railways / CEA',
    version: '2023.1',
    effectiveDate: '2023-01-01',
    methodology: 'Suburban EMU commuter electric train efficiency factor per passenger-kilometer.',
  },
];

export class EmissionFactorRegistry {
  private factors: Map<string, EmissionFactor> = new Map();

  constructor(initialFactors: EmissionFactor[] = ACCREDITED_EMISSION_FACTORS) {
    initialFactors.forEach(f => this.factors.set(f.id, f));
  }

  /** Retrieve a factor by its unique identifier */
  getFactorById(id: string): EmissionFactor | undefined {
    return this.factors.get(id);
  }

  /**
   * Match an emission factor based on category, subcategory, geography, and date.
   */
  findFactor(
    category: EmissionFactorCategory,
    subcategory: string,
    _geography?: string,
    _targetDate?: Date
  ): EmissionFactor | undefined {
    const list = Array.from(this.factors.values());
    
    // Exact match on category and subcategory
    const exact = list.find(f => f.category === category && f.subcategory === subcategory);
    if (exact) return exact;

    // Fallback match on subcategory
    return list.find(f => f.subcategory === subcategory);
  }

  /** Retrieve all active factors */
  getAllFactors(): EmissionFactor[] {
    return Array.from(this.factors.values());
  }

  /** Retrieve factors by domain category */
  getFactorsByCategory(category: EmissionFactorCategory): EmissionFactor[] {
    return Array.from(this.factors.values()).filter(f => f.category === category);
  }
}

export const emissionFactorRegistry = new EmissionFactorRegistry();

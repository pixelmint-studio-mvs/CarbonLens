// ─── Data Normalizer ─────────────────────────────────────────
//
// Converts raw source data (vehicle, electricity, gas) into
// NormalizedActivity[] — a source-agnostic internal format.

import type { NormalizedActivity } from '@/types/carbon';
import type { VehicleData } from '@/types/vehicle';
import type { ElectricityConnection } from '@/types/electricity';
import type { GasConnection } from '@/types/gas';
import { generateId } from '@/lib/utils';

const DEMO_USER_ID = 'usr_001';

/** Normalize Parivahan vehicle data into a transport activity */
export function normalizeVehicleData(vehicle: VehicleData): NormalizedActivity {
  return {
    id: generateId(),
    userId: DEMO_USER_ID,
    source: 'parivahan',
    category: 'transport',
    activityType: 'car_travel',
    amount: vehicle.estimatedMonthlyDistance,
    unit: 'km',
    timestamp: new Date().toISOString(),
    metadata: {
      registrationNumber: vehicle.registrationNumber,
      fuelType: vehicle.fuelType,
      vehicleType: vehicle.vehicleType,
      manufacturer: vehicle.manufacturer,
      model: vehicle.model,
      pucStatus: vehicle.puc.status,
      fcStatus: vehicle.fc.status,
    },
  };
}

/** Normalize electricity data into an energy activity (current month) */
export function normalizeElectricityData(connection: ElectricityConnection): NormalizedActivity {
  return {
    id: generateId(),
    userId: DEMO_USER_ID,
    source: 'electricity_board',
    category: 'energy',
    activityType: 'electricity',
    amount: connection.currentMonth.unitsConsumed,
    unit: 'kWh',
    timestamp: new Date().toISOString(),
    metadata: {
      connectionId: connection.connectionId,
      provider: connection.provider,
      tariffCategory: connection.tariffCategory,
      billingAmount: connection.currentMonth.billingAmount,
      previousUnits: connection.previousMonth.unitsConsumed,
    },
  };
}

/** Normalize gas data into an energy activity (current month) */
export function normalizeGasData(connection: GasConnection): NormalizedActivity {
  return {
    id: generateId(),
    userId: DEMO_USER_ID,
    source: 'gas_provider',
    category: 'energy',
    activityType: 'gas_consumption',
    amount: connection.currentMonth.consumption,
    unit: 'kg',
    timestamp: new Date().toISOString(),
    metadata: {
      accountId: connection.accountId,
      provider: connection.provider,
      gasType: connection.gasType,
      previousConsumption: connection.previousMonth.consumption,
    },
  };
}

/** Normalize all sources into a unified activity list */
export function normalizeAllSources(
  vehicle: VehicleData | null,
  electricity: ElectricityConnection | null,
  gas: GasConnection | null
): NormalizedActivity[] {
  const activities: NormalizedActivity[] = [];

  if (vehicle) activities.push(normalizeVehicleData(vehicle));
  if (electricity) activities.push(normalizeElectricityData(electricity));
  if (gas) activities.push(normalizeGasData(gas));

  return activities;
}

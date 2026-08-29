// ─── Mock Parivahan Vehicle Data ─────────────────────────────

import type { VehicleData } from '@/types/vehicle';

export const mockVehicleData: VehicleData = {
  vehicleId: 'veh_demo_001',
  registrationNumber: 'TN-DEMO-4821',
  vehicleType: 'car',
  fuelType: 'petrol',
  manufacturer: 'Maruti Suzuki',
  model: 'Swift',
  registrationYear: 2022,
  puc: {
    status: 'valid',
    lastVerification: '2026-08-12',
    expiry: '2027-02-12',
    complianceNote: 'Within recorded limits',
  },
  fc: {
    status: 'valid',
    lastVerification: '2026-06-20',
    expiry: '2028-06-20',
  },
  estimatedMonthlyDistance: 742,       // km
  estimatedFuelConsumption: 52.9,      // litres per month (≈14 km/l)
  source: 'Parivahan — Simulated API',
};

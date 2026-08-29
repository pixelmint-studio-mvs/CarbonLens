import { describe, it, expect } from 'vitest';
import { simulatorEngine } from './SimulatorEngine';
import type { NormalizedActivity } from '../../domain/models/NormalizedActivity';

describe('SimulatorEngine', () => {
  const baseActivities: NormalizedActivity[] = [
    {
      id: '1', userId: 'u1', category: 'ELECTRICITY', subcategory: 'grid_electricity',
      title: 'Electricity', source: 'app', sourceRecordId: '1', timestamp: new Date(),
      rawMeasurement: 300, rawUnit: 'kwh', standardizedMeasurement: 300, standardizedUnit: 'kwh',
      dataConfidence: 'VERIFIED', verificationStatus: 'VERIFIED', sourceProvenance: { connectorId: 'a', consentId: 'a', fetchedAt: new Date() }
    },
    {
      id: '2', userId: 'u1', category: 'TRANSPORT', subcategory: 'petrol_car',
      title: 'Drive', source: 'app', sourceRecordId: '2', timestamp: new Date(),
      rawMeasurement: 200, rawUnit: 'km', standardizedMeasurement: 200, standardizedUnit: 'km',
      dataConfidence: 'USER_REPORTED', verificationStatus: 'USER_REPORTED', sourceProvenance: { connectorId: 'a', consentId: 'a', fetchedAt: new Date() }
    }
  ];

  it('calculates 10% electricity reduction scenario correctly', () => {
    const result = simulatorEngine.simulate(baseActivities, {
      id: 'reduce_electricity',
      title: 'Reduce Electricity',
      description: 'Test',
      category: 'ELECTRICITY',
      parameters: { percent: 10 }
    });

    expect(result.isSimulated).toBe(true);
    expect(result.reductionKg).toBeGreaterThan(0);
    expect(result.simulatedTotalKg).toBeLessThan(result.originalTotalKg);
  });

  it('calculates swap car for transit scenario correctly', () => {
    const result = simulatorEngine.simulate(baseActivities, {
      id: 'swap_car_for_transit',
      title: 'Swap Car for Transit',
      description: 'Test',
      category: 'TRANSPORT',
      parameters: { percent: 50 }
    });

    expect(result.isSimulated).toBe(true);
    expect(result.reductionKg).toBeGreaterThan(0);
    expect(result.simulatedTotalKg).toBeLessThan(result.originalTotalKg);

    // There should be 3 calculations now (1 elec, 1 halved car, 1 new metro)
    expect(result.simulatedCalculations.length).toBe(3);
  });
});

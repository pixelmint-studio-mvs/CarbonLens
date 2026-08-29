import type { NormalizedActivity } from '../../domain/models/NormalizedActivity';
import type { SimulationScenario, SimulationResult } from '../../domain/models/Simulation';
import { calculationEngine } from './CalculationEngine';

export class SimulatorEngine {
  /**
   * Applies a hypothetical scenario to the actual baseline data.
   */
  simulate(
    actualActivities: NormalizedActivity[],
    scenario: SimulationScenario
  ): SimulationResult {
    // 1. Calculate original total
    const actualCalculations = calculationEngine.calculateMany(actualActivities);
    const originalTotalKg = Math.round(actualCalculations.reduce((sum, c) => sum + c.result, 0) * 100) / 100;

    // 2. Clone activities to simulate modifications
    const simulatedActivities = actualActivities.map(a => ({ ...a, id: `sim-${a.id}` }));

    // 3. Apply scenario parameters
    if (scenario.id === 'reduce_electricity') {
      const reductionPercent = (scenario.parameters.percent as number) || 0;
      const multiplier = 1 - (reductionPercent / 100);
      
      for (const act of simulatedActivities) {
        if (act.category === 'ELECTRICITY') {
          act.standardizedMeasurement *= multiplier;
          act.rawMeasurement *= multiplier;
        }
      }
    } 
    else if (scenario.id === 'swap_car_for_transit') {
      const swapPercent = (scenario.parameters.percent as number) || 0;
      const multiplier = 1 - (swapPercent / 100);
      
      let swappedKm = 0;
      
      for (const act of simulatedActivities) {
        if (act.category === 'TRANSPORT' && act.subcategory.includes('car')) {
          const origMeasurement = act.standardizedMeasurement;
          act.standardizedMeasurement *= multiplier;
          act.rawMeasurement *= multiplier;
          swappedKm += (origMeasurement - act.standardizedMeasurement);
        }
      }
      
      // If we swapped km, add a new simulated metro transit activity
      if (swappedKm > 0) {
        simulatedActivities.push({
          id: `sim-metro-swap-${Date.now()}`,
          userId: 'usr_001',
          category: 'TRANSPORT',
          subcategory: 'metro_transit',
          title: 'Simulated Metro Swap',
          source: 'What-If Simulator',
          sourceRecordId: 'sim_001',
          timestamp: new Date(),
          rawMeasurement: swappedKm,
          rawUnit: 'passenger_km',
          standardizedMeasurement: swappedKm,
          standardizedUnit: 'passenger_km',
          dataConfidence: 'ESTIMATED',
          verificationStatus: 'ESTIMATED',
          sourceProvenance: { connectorId: 'simulator', consentId: 'sim', fetchedAt: new Date() }
        });
      }
    }

    // 4. Calculate simulated results
    const simulatedCalculations = calculationEngine.calculateMany(simulatedActivities);
    const simulatedTotalKg = Math.round(simulatedCalculations.reduce((sum, c) => sum + c.result, 0) * 100) / 100;

    const reductionKg = Math.max(0, Math.round((originalTotalKg - simulatedTotalKg) * 100) / 100);

    return {
      scenarioId: scenario.id,
      isSimulated: true,
      originalTotalKg,
      simulatedTotalKg,
      reductionKg,
      simulatedCalculations
    };
  }
}

export const simulatorEngine = new SimulatorEngine();

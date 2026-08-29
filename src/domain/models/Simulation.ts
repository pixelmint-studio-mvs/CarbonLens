import type { EmissionFactorCategory } from './EmissionFactor';
import type { CalculationResult } from './CalculationResult';

export interface SimulationScenario {
  id: string;
  title: string;
  description: string;
  category: EmissionFactorCategory | 'ALL';
  
  /**
   * Represents the simulated changes to apply to the historical baseline.
   * e.g., 'reduce_electricity_percent'
   */
  parameters: Record<string, number | string>;
}

export interface SimulationResult {
  scenarioId: string;
  
  /** Identifies this result as a simulated 'what-if' dataset */
  isSimulated: true;
  
  /** The original baseline footprint in kg CO₂e */
  originalTotalKg: number;
  
  /** The simulated footprint in kg CO₂e */
  simulatedTotalKg: number;
  
  /** The net reduction in kg CO₂e */
  reductionKg: number;
  
  /** A collection of deterministic calculation results for the simulated activities */
  simulatedCalculations: CalculationResult[];
}

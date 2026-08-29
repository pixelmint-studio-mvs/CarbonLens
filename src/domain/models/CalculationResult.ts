/**
 * Calculation Result Domain Model
 * 
 * Represents a deterministic, immutable calculation of environmental impact.
 * Contains complete step-by-step arithmetic and emission factor provenance for explanation.
 */

import type { DataConfidenceLevel, NormalizedActivity } from './NormalizedActivity';
import type { EmissionFactor } from './EmissionFactor';

export interface CalculationInputValues {
  amount: number;
  unit: string;
  factorValue: number;
  factorUnit: string;
  [key: string]: unknown;
}

export interface CalculationProvenance {
  activityTitle: string;
  activitySource: string;
  activityTimestamp: Date;
  confidence: DataConfidenceLevel;
  factorId: string;
  factorSource: string;
  factorVersion: string;
  factorGeography: string;
  factorMethodology: string;
  factorEffectiveDate: string;
}

export interface CalculationResult {
  /** Unique calculation run identifier */
  id: string;
  
  /** Reference to originating NormalizedActivity */
  activityId: string;
  
  /** Full normalized activity snapshot */
  activity: NormalizedActivity;
  
  /** Emission factor ID used in calculation */
  factorId: string;
  
  /** Version of emission factor used */
  factorVersion: string;
  
  /** Emission factor snapshot */
  emissionFactor: EmissionFactor;
  
  /** Human-readable mathematical formula (e.g. "342 kWh × 0.82 kg CO₂e/kWh") */
  formula: string;
  
  /** Explicit input parameters */
  inputValues: CalculationInputValues;
  
  /** Calculated environmental impact (kg CO₂e) */
  result: number;
  
  /** Output unit */
  unit: 'kg CO₂e';
  
  /** Timestamp when calculation was performed */
  calculationTimestamp: Date;
  
  /** Comprehensive provenance record for "Why this number?" audits */
  provenance: CalculationProvenance;
}

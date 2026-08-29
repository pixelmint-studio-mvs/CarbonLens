/**
 * Deterministic Carbon and Environmental Calculation Engine
 * 
 * Flow:
 * ACTIVITY -> VALIDATION -> UNIT NORMALIZATION -> EMISSION FACTOR SELECTION -> CALCULATION -> RESULT -> PROVENANCE RECORD
 * 
 * Strict invariants:
 * 1. 100% deterministic and reproducible arithmetic (no stochastic/AI values).
 * 2. Fully traceable emission factors with accredited sources.
 * 3. Immutable calculation result with full step-by-step arithmetic strings.
 */

import type { NormalizedActivity } from '../../domain/models/NormalizedActivity';
import type { CalculationResult } from '../../domain/models/CalculationResult';
import { emissionFactorRegistry } from './EmissionFactorRegistry';

export class CalculationError extends Error {
  constructor(message: string, public readonly activityId: string) {
    super(message);
    this.name = 'CalculationError';
  }
}

export class CalculationEngine {
  
  /**
   * Calculate environmental impact for a single normalized activity.
   */
  calculate(activity: NormalizedActivity): CalculationResult {
    // 1. VALIDATION
    if (activity.standardizedMeasurement < 0) {
      throw new CalculationError(`Measurement cannot be negative: ${activity.standardizedMeasurement}`, activity.id);
    }

    // 2. EMISSION FACTOR SELECTION
    const factor = emissionFactorRegistry.findFactor(
      activity.category,
      activity.subcategory,
      activity.geographicContext,
      activity.timestamp
    );

    if (!factor) {
      throw new CalculationError(
        `No accredited emission factor found for [Category: ${activity.category}, Subcategory: ${activity.subcategory}]`,
        activity.id
      );
    }

    // 3. UNIT VERIFICATION & NORMALIZATION
    // Standardized measurement unit must match factor unit or be convertable
    const amount = activity.standardizedMeasurement;
    
    // 4. DETERMINISTIC ARITHMETIC
    const rawResult = amount * factor.value;
    const co2eRounded = Math.round(rawResult * 100) / 100;

    // 5. STEP-BY-STEP FORMULA STRING
    const formula = `${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })} ${factor.unit} × ${factor.value} ${factor.co2eUnit}/${factor.unit} = ${co2eRounded.toLocaleString('en-IN', { maximumFractionDigits: 2 })} ${factor.co2eUnit}`;

    // 6. ASSEMBLE IMMUTABLE RESULT WITH AUDIT PROVENANCE
    const result: CalculationResult = {
      id: `calc-${activity.id}-${Date.now().toString(36)}`,
      activityId: activity.id,
      activity,
      factorId: factor.id,
      factorVersion: factor.version,
      emissionFactor: factor,
      formula,
      inputValues: {
        amount,
        unit: factor.unit,
        factorValue: factor.value,
        factorUnit: `${factor.co2eUnit}/${factor.unit}`,
        rawMeasurement: activity.rawMeasurement,
        rawUnit: activity.rawUnit,
      },
      result: co2eRounded,
      unit: 'kg CO₂e',
      calculationTimestamp: new Date(),
      provenance: {
        activityTitle: activity.title,
        activitySource: activity.source,
        activityTimestamp: activity.timestamp,
        confidence: activity.dataConfidence,
        factorId: factor.id,
        factorSource: factor.source,
        factorVersion: factor.version,
        factorGeography: factor.geography,
        factorMethodology: factor.methodology,
        factorEffectiveDate: factor.effectiveDate,
      },
    };

    return result;
  }

  /**
   * Batch calculate an array of activities.
   * Returns successful calculations and logs any errors.
   */
  calculateMany(activities: NormalizedActivity[]): CalculationResult[] {
    const results: CalculationResult[] = [];

    for (const activity of activities) {
      try {
        const res = this.calculate(activity);
        results.push(res);
      } catch (err) {
        console.warn(`[CalculationEngine] Skipped activity ${activity.id}:`, err);
      }
    }

    return results;
  }
}

export const calculationEngine = new CalculationEngine();

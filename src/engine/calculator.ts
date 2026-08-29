// ─── Carbon Calculator ───────────────────────────────────────
//
// Deterministic calculation pipeline:
// NormalizedActivity × EmissionFactor = CarbonCalculationResult
//
// Every result includes full provenance tracing.

import type { NormalizedActivity, CarbonCalculationResult, EmissionFactor } from '@/types/carbon';
import { getEmissionFactor, EMISSION_FACTORS } from './emission-factors';

/**
 * Calculate emissions for a single normalized activity.
 * Returns null if no matching emission factor is found.
 */
export function calculateSingleEmission(
  activity: NormalizedActivity
): CarbonCalculationResult | null {
  const factor = getEmissionFactor(activity.activityType);
  if (!factor) return null;

  const co2e = activity.amount * factor.factor;

  return {
    activityId: activity.id,
    activity,
    factor,
    co2e: Math.round(co2e * 100) / 100,
    calculation: `${activity.amount} ${activity.unit} × ${factor.factor} ${factor.co2eUnit}/${factor.unit}`,
    methodology: factor.methodology,
    source: factor.source,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Calculate emissions for all normalized activities.
 * Skips activities with no matching emission factor.
 */
export function calculateAllEmissions(
  activities: NormalizedActivity[]
): CarbonCalculationResult[] {
  return activities
    .map((a) => calculateSingleEmission(a))
    .filter((r): r is CarbonCalculationResult => r !== null);
}

/**
 * Calculate total CO₂e from a set of results.
 */
export function totalCo2e(results: CarbonCalculationResult[]): number {
  return Math.round(results.reduce((sum, r) => sum + r.co2e, 0) * 100) / 100;
}

/**
 * Calculate CO₂e by category from results.
 */
export function co2eByCategory(
  results: CarbonCalculationResult[]
): Record<string, number> {
  const byCategory: Record<string, number> = {};
  for (const r of results) {
    const cat = r.activity.category;
    byCategory[cat] = (byCategory[cat] || 0) + r.co2e;
  }
  // Round each
  for (const key of Object.keys(byCategory)) {
    byCategory[key] = Math.round(byCategory[key] * 100) / 100;
  }
  return byCategory;
}

/**
 * What-If recalculation: given modified amounts per activityType,
 * recalculate total CO₂e.
 */
export function whatIfCalculation(
  modifiedAmounts: Record<string, number>
): { total: number; results: CarbonCalculationResult[] } {
  const results: CarbonCalculationResult[] = [];

  for (const [activityType, amount] of Object.entries(modifiedAmounts)) {
    const factor = getEmissionFactor(activityType);
    if (!factor) continue;

    const co2e = amount * factor.factor;
    results.push({
      activityId: `whatif_${activityType}`,
      activity: {
        id: `whatif_${activityType}`,
        userId: 'usr_001',
        source: 'manual',
        category: factor.category,
        activityType,
        amount,
        unit: factor.unit,
        timestamp: new Date().toISOString(),
        metadata: { isWhatIf: true },
      },
      factor,
      co2e: Math.round(co2e * 100) / 100,
      calculation: `${amount} ${factor.unit} × ${factor.factor} ${factor.co2eUnit}/${factor.unit}`,
      methodology: factor.methodology,
      source: factor.source,
      timestamp: new Date().toISOString(),
    });
  }

  return {
    total: Math.round(results.reduce((sum, r) => sum + r.co2e, 0) * 100) / 100,
    results,
  };
}

/** Get all available emission factors */
export function getAllFactors(): EmissionFactor[] {
  return EMISSION_FACTORS;
}

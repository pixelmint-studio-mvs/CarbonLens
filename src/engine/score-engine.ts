// ─── Carbon Score Engine ─────────────────────────────────────
//
// Calculates a 0-100 score broken into 4 sub-scores (25 each).
// Higher = better (lower emissions).

import type { CarbonScoreBreakdown } from '@/types/carbon';
import { clamp } from '@/lib/utils';

/**
 * Sub-score benchmarks (monthly kg CO₂e thresholds for max/min score).
 * A user scoring below 'good' gets full 25; above 'bad' gets 0.
 */
const BENCHMARKS = {
  transport: { good: 50, bad: 300 },    // kg CO₂e per month
  energy: { good: 200, bad: 600 },      // kg CO₂e per month
  waste: { good: 10, bad: 80 },         // kg CO₂e per month
};

function subScore(actual: number, good: number, bad: number, maxScore: number): number {
  if (actual <= good) return maxScore;
  if (actual >= bad) return 0;
  const ratio = 1 - (actual - good) / (bad - good);
  return Math.round(ratio * maxScore);
}

function getScoreLabel(score: number): string {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Moderate';
  if (score >= 30) return 'Needs Improvement';
  return 'Critical';
}

/**
 * Calculate carbon score from category-level CO₂e.
 * @param transportCo2e - Monthly transport kg CO₂e
 * @param energyCo2e    - Monthly energy kg CO₂e (electricity + gas)
 * @param wasteCo2e     - Monthly waste kg CO₂e
 * @param actionScore   - 0-25 based on action consistency (defaults to 16 for demo)
 */
export function calculateCarbonScore(
  transportCo2e: number,
  energyCo2e: number,
  wasteCo2e: number,
  actionScore: number = 16
): CarbonScoreBreakdown {
  const transport = subScore(transportCo2e, BENCHMARKS.transport.good, BENCHMARKS.transport.bad, 25);
  const energy = subScore(energyCo2e, BENCHMARKS.energy.good, BENCHMARKS.energy.bad, 25);
  const waste = subScore(wasteCo2e, BENCHMARKS.waste.good, BENCHMARKS.waste.bad, 25);
  const action = clamp(actionScore, 0, 25);

  const overall = clamp(transport + energy + waste + action, 0, 100);

  return {
    overall,
    transport,
    energy,
    waste,
    actionConsistency: action,
    label: getScoreLabel(overall),
  };
}

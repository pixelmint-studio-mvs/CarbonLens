// ─── Policy Engine ───────────────────────────────────────────
//
// Prototype carbon policy simulation.
// NOT official government penalties — clearly labelled as simulated.

import type {
  ImpactLevel,
  PolicyThreshold,
  PolicyStatus,
  PolicyPenalty,
  PolicyIncentive,
  PolicyReductionAction,
} from '@/types/policy';

export const POLICY_THRESHOLDS: PolicyThreshold[] = [
  {
    level: 'low',
    minCo2e: 0,
    maxCo2e: 2000,
    label: 'Low Impact',
    description: 'Your estimated footprint is within the CarbonLens low-impact range.',
  },
  {
    level: 'moderate',
    minCo2e: 2001,
    maxCo2e: 3500,
    label: 'Moderate Impact',
    description: 'Your estimated footprint is above the CarbonLens target range.',
  },
  {
    level: 'high',
    minCo2e: 3501,
    maxCo2e: 5000,
    label: 'High Impact',
    description: 'Your estimated footprint is significantly above the CarbonLens target range.',
  },
  {
    level: 'critical',
    minCo2e: 5001,
    maxCo2e: Infinity,
    label: 'Critical Impact',
    description: 'Your estimated footprint requires urgent attention.',
  },
];

const LOW_IMPACT_INCENTIVES: PolicyIncentive[] = [
  { id: 'inc_01', label: 'Green Points', description: '+50 green points this month', type: 'green_points', isSimulated: true },
  { id: 'inc_02', label: 'Community Ranking Boost', description: 'Top 20% in your area', type: 'ranking_boost', isSimulated: true },
  { id: 'inc_03', label: 'Sustainability Badge', description: 'Eco Conscious badge earned', type: 'badge', isSimulated: true },
  { id: 'inc_04', label: 'Simulated Concession Eligibility', description: 'Eligible for utility incentive program', type: 'concession', isSimulated: true },
];

/** Classify impact level based on monthly kg CO₂e */
export function classifyImpact(monthlyKgCo2e: number): ImpactLevel {
  for (const t of POLICY_THRESHOLDS) {
    if (monthlyKgCo2e >= t.minCo2e && monthlyKgCo2e <= t.maxCo2e) {
      return t.level;
    }
  }
  return 'moderate';
}

/** Get threshold info for an impact level */
export function getThreshold(level: ImpactLevel): PolicyThreshold {
  return POLICY_THRESHOLDS.find((t) => t.level === level)!;
}

/** Calculate simulated penalty for high-impact users */
function calculatePenalty(level: ImpactLevel, totalCo2e: number): PolicyPenalty | undefined {
  if (level === 'low') return undefined;

  const penaltyRates: Record<ImpactLevel, number> = {
    low: 0,
    moderate: 0.35,     // ₹0.35 per kg CO₂e
    high: 0.55,          // ₹0.55 per kg CO₂e
    critical: 0.80,      // ₹0.80 per kg CO₂e
  };

  const rate = penaltyRates[level];
  const amount = Math.round(totalCo2e * rate);
  const reductionPotential = Math.round(amount * 0.65);

  return {
    level,
    amount,
    reductionPotential,
    description: `Simulated environmental contribution based on estimated footprint.`,
  };
}

/** Generate reduction actions */
function generateReductionActions(level: ImpactLevel): PolicyReductionAction[] {
  if (level === 'low') return [];

  return [
    {
      action: 'Reduce transportation emissions by 15%',
      potentialReduction: 21.4,
      potentialSaving: Math.round(21.4 * 0.45),
      effort: 'medium',
    },
    {
      action: 'Switch to energy-efficient appliances',
      potentialReduction: 38.0,
      potentialSaving: Math.round(38.0 * 0.45),
      effort: 'low',
    },
    {
      action: 'Use public transport twice per week',
      potentialReduction: 28.6,
      potentialSaving: Math.round(28.6 * 0.45),
      effort: 'low',
    },
  ];
}

/** Evaluate full policy status for a user */
export function evaluatePolicy(monthlyKgCo2e: number): PolicyStatus {
  const level = classifyImpact(monthlyKgCo2e);

  return {
    impactLevel: level,
    totalCo2e: monthlyKgCo2e,
    penalty: calculatePenalty(level, monthlyKgCo2e),
    incentives: level === 'low' ? LOW_IMPACT_INCENTIVES : [],
    isSimulated: true,
    reductionActions: generateReductionActions(level),
  };
}

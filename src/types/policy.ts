// ─── Carbon Policy Types ─────────────────────────────────────

export type ImpactLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface PolicyThreshold {
  level: ImpactLevel;
  minCo2e: number;   // kg CO₂e per month
  maxCo2e: number;
  label: string;
  description: string;
}

export interface PolicyPenalty {
  level: ImpactLevel;
  amount: number;           // ₹ simulated
  reductionPotential: number; // ₹ if user reduces
  description: string;
}

export interface PolicyIncentive {
  id: string;
  label: string;
  description: string;
  type: 'green_points' | 'ranking_boost' | 'badge' | 'concession' | 'reward';
  isSimulated: true;
}

export interface PolicyStatus {
  impactLevel: ImpactLevel;
  totalCo2e: number;
  penalty?: PolicyPenalty;
  incentives: PolicyIncentive[];
  /** Always true in prototype */
  isSimulated: true;
  reductionActions: PolicyReductionAction[];
}

export interface PolicyReductionAction {
  action: string;
  potentialReduction: number;   // kg CO₂e
  potentialSaving: number;      // ₹ simulated
  effort: 'low' | 'medium' | 'high';
}

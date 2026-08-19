// ─── Emission Categories ─────────────────────────────────────

export type EmissionCategory = 'transport' | 'energy' | 'waste' | 'other';

export const EMISSION_CATEGORY_LABELS: Record<EmissionCategory, string> = {
  transport: 'Transportation',
  energy: 'Energy',
  waste: 'Waste',
  other: 'Other',
};

export const EMISSION_CATEGORY_COLORS: Record<EmissionCategory, string> = {
  transport: 'var(--color-accent)',        // Orange
  energy: 'oklch(0.72 0.15 250)',          // Blue
  waste: 'oklch(0.72 0.15 155)',           // Green
  other: 'oklch(0.60 0.05 250)',           // Gray-blue
};

// ─── Carbon Activity ─────────────────────────────────────────

export interface CarbonActivity {
  id: string;
  category: EmissionCategory;
  activityType: string;
  description: string;
  amount: number;
  unit: string;
  /** Estimated CO₂e in kg — MOCK VALUE in Phase 1 */
  estimatedCo2e: number;
  date: string;
  source: string;
  icon?: string;
}

// ─── Emission Breakdown ──────────────────────────────────────

export interface EmissionBreakdown {
  category: EmissionCategory;
  label: string;
  value: number;       // kg CO₂e
  percentage: number;  // 0-100
  trend: number;       // % change from previous period
}

// ─── Monthly Data ────────────────────────────────────────────

export interface MonthlyDataPoint {
  month: string;       // "Jan", "Feb", etc.
  value: number;       // kg CO₂e
  year: number;
}

// ─── Carbon Profile ──────────────────────────────────────────

export interface CarbonProfile {
  /** Total monthly footprint in kg CO₂e */
  totalFootprint: number;
  /** Carbon score 0-100 (higher = better) */
  carbonScore: number;
  /** Score label */
  scoreLabel: string;
  /** % change month-over-month (negative = improvement) */
  trend: number;
  /** Breakdown by category */
  breakdown: EmissionBreakdown[];
  /** Monthly trend data */
  monthlyTrend: MonthlyDataPoint[];
  /** Top emission source */
  topSource: EmissionCategory;
}

// ─── Emission Factor (prepared for Phase 2) ──────────────────

export interface EmissionFactor {
  id: string;
  category: EmissionCategory;
  activityType: string;
  factor: number;        // kg CO₂e per unit
  unit: string;
  source: string;        // Data source reference
  region: string;
  lastUpdated: string;
}

// ─── Carbon Insight ──────────────────────────────────────────

export interface CarbonInsight {
  id: string;
  type: 'positive' | 'negative' | 'neutral' | 'suggestion';
  title: string;
  description: string;
  category: EmissionCategory;
  impact?: number;      // Estimated kg CO₂e impact
  priority: 'high' | 'medium' | 'low';
}

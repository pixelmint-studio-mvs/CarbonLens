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

// ─── Emission Factor — Phase 2 Enhanced ──────────────────────

export interface EmissionFactor {
  id: string;
  category: EmissionCategory;
  activityType: string;
  factor: number;          // kg CO₂e per unit
  unit: string;
  co2eUnit: string;        // "kg CO₂e"
  source: string;          // Data source reference
  sourceVersion: string;   // Version of the source data
  geography: string;       // "India", "Tamil Nadu", etc.
  effectiveDate: string;   // ISO date
  methodology: string;     // Brief description
  region: string;
  lastUpdated: string;
}

// ─── Normalized Activity (Phase 2) ──────────────────────────

export type ActivitySource = 'parivahan' | 'electricity_board' | 'gas_provider' | 'manual';

export interface NormalizedActivity {
  id: string;
  userId: string;
  source: ActivitySource;
  category: EmissionCategory;
  activityType: string;
  amount: number;
  unit: string;
  timestamp: string;
  metadata: Record<string, unknown>;
}

// ─── Carbon Calculation Result (Phase 2) ────────────────────

export interface CarbonCalculationResult {
  activityId: string;
  activity: NormalizedActivity;
  factor: EmissionFactor;
  co2e: number;            // kg CO₂e
  calculation: string;     // e.g. "742 km × 0.192 kg CO₂e/km"
  methodology: string;
  source: string;
  timestamp: string;
}

// ─── Carbon Score Breakdown (Phase 2) ───────────────────────

export interface CarbonScoreBreakdown {
  overall: number;         // 0-100
  transport: number;       // 0-25
  energy: number;          // 0-25
  waste: number;           // 0-25
  actionConsistency: number; // 0-25
  label: string;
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

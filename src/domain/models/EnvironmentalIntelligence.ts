/**
 * Personal Environmental Intelligence Domain Models
 * 
 * Defines the 5 distinct performance pillars, personal baseline metrics,
 * multi-period comparisons, and evidence-backed deterministic insight models.
 */

import type { EmissionFactorCategory } from './EmissionFactor';

export type ComparisonTrend = 'IMPROVED' | 'WORSENED' | 'STABLE';

export interface ComparisonMetric {
  currentValue: number;
  referenceValue: number;
  deltaValue: number;
  percentChange: number;
  trendDirection: ComparisonTrend;
  comparisonLabel: string;
}

export interface MultiPeriodComparisons {
  vsBaseline: ComparisonMetric;
  vsPreviousMonth: ComparisonMetric;
  vsPreviousQuarter: ComparisonMetric;
}

export interface PersonalBaseline {
  startDate: Date;
  endDate: Date;
  periodDays: number;
  totalCo2eKg: number;
  monthlyAverageKg: number;
  monthlyAverageTonnes: number;
  categoryAverages: Record<string, number>;
}

export interface SustainableActionItem {
  id: string;
  title: string;
  category: EmissionFactorCategory;
  date: Date;
  impactAvoidedKg: number;
  source: string;
  description: string;
}

export interface PerformancePillars {
  /** Pillar 1: Absolute Environmental Impact */
  absoluteImpact: {
    totalCo2eTonnes: number;
    totalCo2eKg: number;
    currentMonthTonnes: number;
    currentMonthKg: number;
    categoryBreakdown: {
      category: EmissionFactorCategory;
      name: string;
      percentage: number;
      co2eTonnes: number;
      co2eKg: number;
    }[];
    largestContributor: {
      category: EmissionFactorCategory;
      name: string;
      percentage: number;
    } | null;
  };

  /** Pillar 2: Operational & Lifestyle Efficiency */
  efficiency: {
    monthlyElectricityKwh: number;
    cleanTransitSharePercent: number;
    totalCleanTransitJourneys: number;
    efficiencyRating: 'HIGH' | 'MODERATE' | 'NEEDS_OPTIMIZATION';
    efficiencyHighlights: string[];
  };

  /** Pillar 3: Improvement Over Time */
  improvement: {
    comparisons: MultiPeriodComparisons;
    statusLabel: string;
    isImproving: boolean;
  };

  /** Pillar 4: Regulatory & Environmental Compliance */
  compliance: {
    pucStatus: 'VALID' | 'EXPIRING_SOON' | 'EXPIRED' | 'NOT_APPLICABLE';
    pucDetails: string;
    fitnessStatus: 'VALID' | 'EXPIRED' | 'NOT_APPLICABLE';
    fitnessDetails: string;
    allCompliant: boolean;
    complianceScoreText: string;
  };

  /** Pillar 5: Verified Sustainable Actions */
  verifiedSustainableActions: {
    totalActionsCount: number;
    totalAvoidedCo2eKg: number;
    actions: SustainableActionItem[];
  };
}

export type InsightType = 'POSITIVE' | 'ATTENTION' | 'INFORMATIONAL' | 'MILESTONE';

export interface InsightEvidence {
  metricName: string;
  currentValue: string;
  previousValue?: string;
  changePercentage?: number;
  sourceAuthority: string;
  timestamp: Date;
  rawRecordSummary?: string;
  formulaNote?: string;
}

export interface EvidenceBasedInsight {
  id: string;
  ruleId: string;
  type: InsightType;
  category: EmissionFactorCategory | 'ALL';
  title: string;
  description: string;
  evidence: InsightEvidence;
  importance: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface EnvironmentalIntelligenceProfile {
  userId: string;
  generatedAt: Date;
  baseline: PersonalBaseline;
  pillars: PerformancePillars;
  insights: EvidenceBasedInsight[];
}

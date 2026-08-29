/**
 * Personal Environmental Intelligence Engine
 * 
 * Computes the 5 distinct performance pillars, establishes personal baselines,
 * executes multi-period comparisons, and evaluates deterministic, evidence-based insights.
 * 
 * Strict invariants:
 * 1. Zero AI hallucinations — every insight links to verified data records and arithmetic.
 * 2. Non-judgmental, constructive framing without shaming.
 * 3. Clear separation between Absolute Impact, Efficiency, Improvement, Compliance, and Verified Actions.
 */

import type { CalculationResult } from '../../domain/models/CalculationResult';
import type { NormalizedActivity } from '../../domain/models/NormalizedActivity';
import type { RawEnvironmentalData } from '../../domain/ports/DataConnector';
import type {
  EnvironmentalIntelligenceProfile,
  PersonalBaseline,
  PerformancePillars,
  EvidenceBasedInsight,
  ComparisonMetric,
  MultiPeriodComparisons,
  SustainableActionItem
} from '../../domain/models/EnvironmentalIntelligence';
import type { EmissionFactorCategory } from '../../domain/models/EmissionFactor';

export class EnvironmentalIntelligenceEngine {

  /**
   * Synthesize the complete intelligence profile for a user from their calculation ledger.
   */
  synthesize(
    calculations: CalculationResult[],
    normalizedActivities: NormalizedActivity[],
    rawData: RawEnvironmentalData[],
    userId: string = 'usr_001'
  ): EnvironmentalIntelligenceProfile {
    const baseline = this.computeBaseline(calculations);
    const comparisons = this.computeComparisons(calculations, baseline);
    const pillars = this.evaluatePillars(calculations, normalizedActivities, rawData, baseline, comparisons);
    const insights = this.generateInsights(pillars, calculations, normalizedActivities);

    return {
      userId,
      generatedAt: new Date(),
      baseline,
      pillars,
      insights,
    };
  }

  /**
   * Establish reference baseline (e.g. earliest 90 days or initial recorded periods).
   */
  computeBaseline(calculations: CalculationResult[]): PersonalBaseline {
    if (calculations.length === 0) {
      return {
        startDate: new Date(),
        endDate: new Date(),
        periodDays: 90,
        totalCo2eKg: 0,
        monthlyAverageKg: 0,
        monthlyAverageTonnes: 0,
        categoryAverages: {},
      };
    }

    // Sort by timestamp ascending
    const sorted = [...calculations].sort(
      (a, b) => new Date(a.activity.timestamp).getTime() - new Date(b.activity.timestamp).getTime()
    );

    const firstDate = new Date(sorted[0].activity.timestamp);
    const latestDate = new Date(sorted[sorted.length - 1].activity.timestamp);
    const diffMs = Math.max(1, latestDate.getTime() - firstDate.getTime());
    const periodDays = Math.max(30, Math.round(diffMs / (1000 * 60 * 60 * 24)));
    const monthsCount = Math.max(1, periodDays / 30);

    const totalCo2eKg = Math.round(calculations.reduce((sum, c) => sum + c.result, 0) * 100) / 100;
    const monthlyAverageKg = Math.round((totalCo2eKg / monthsCount) * 100) / 100;
    const monthlyAverageTonnes = Math.round((monthlyAverageKg / 1000) * 100) / 100;

    const categoryAverages: Record<string, number> = {};
    calculations.forEach(c => {
      const cat = c.activity.category;
      categoryAverages[cat] = (categoryAverages[cat] || 0) + c.result;
    });

    Object.keys(categoryAverages).forEach(k => {
      categoryAverages[k] = Math.round((categoryAverages[k] / monthsCount) * 100) / 100;
    });

    return {
      startDate: firstDate,
      endDate: latestDate,
      periodDays,
      totalCo2eKg,
      monthlyAverageKg,
      monthlyAverageTonnes,
      categoryAverages,
    };
  }

  /**
   * Compute multi-period comparisons: vs Baseline, vs Previous Month, vs Previous Quarter.
   */
  computeComparisons(calculations: CalculationResult[], baseline: PersonalBaseline): MultiPeriodComparisons {
    // Group by month
    const monthlyMap = new Map<string, number>();
    calculations.forEach(c => {
      const dt = new Date(c.activity.timestamp);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(key, (monthlyMap.get(key) || 0) + c.result);
    });

    const sortedMonthKeys = Array.from(monthlyMap.keys()).sort();
    const latestMonthKey = sortedMonthKeys[sortedMonthKeys.length - 1];
    const prevMonthKey = sortedMonthKeys[sortedMonthKeys.length - 2];

    const currentMonthKg = latestMonthKey ? (monthlyMap.get(latestMonthKey) || 0) : baseline.monthlyAverageKg;
    const prevMonthKg = prevMonthKey ? (monthlyMap.get(prevMonthKey) || 0) : currentMonthKg;

    // 1. vs Baseline
    const vsBaseline = this.buildMetricComparison(
      currentMonthKg,
      baseline.monthlyAverageKg,
      'vs 90-Day Personal Baseline'
    );

    // 2. vs Previous Month
    const vsPreviousMonth = this.buildMetricComparison(
      currentMonthKg,
      prevMonthKg,
      'vs Previous Month'
    );

    // 3. vs Previous Quarter (avg of last 3 months vs prior)
    let curQuarterAvg = currentMonthKg;
    let prevQuarterAvg = baseline.monthlyAverageKg;

    if (sortedMonthKeys.length >= 6) {
      const last3 = sortedMonthKeys.slice(-3).map(k => monthlyMap.get(k) || 0);
      const prior3 = sortedMonthKeys.slice(-6, -3).map(k => monthlyMap.get(k) || 0);
      curQuarterAvg = last3.reduce((a, b) => a + b, 0) / 3;
      prevQuarterAvg = prior3.reduce((a, b) => a + b, 0) / 3;
    }

    const vsPreviousQuarter = this.buildMetricComparison(
      curQuarterAvg,
      prevQuarterAvg,
      'vs Previous Quarter'
    );

    return {
      vsBaseline,
      vsPreviousMonth,
      vsPreviousQuarter,
    };
  }

  private buildMetricComparison(current: number, reference: number, label: string): ComparisonMetric {
    const curRounded = Math.round(current * 100) / 100;
    const refRounded = Math.round(reference * 100) / 100;
    const delta = Math.round((curRounded - refRounded) * 100) / 100;
    
    let percent = 0;
    if (refRounded > 0) {
      percent = Math.round(((curRounded - refRounded) / refRounded) * 1000) / 10;
    }

    let trendDirection: 'IMPROVED' | 'WORSENED' | 'STABLE' = 'STABLE';
    if (percent < -1.5) {
      trendDirection = 'IMPROVED'; // lower carbon is improved
    } else if (percent > 1.5) {
      trendDirection = 'WORSENED';
    }

    return {
      currentValue: curRounded,
      referenceValue: refRounded,
      deltaValue: delta,
      percentChange: percent,
      trendDirection,
      comparisonLabel: label,
    };
  }

  /**
   * Evaluate the 5 distinct performance pillars.
   */
  evaluatePillars(
    calculations: CalculationResult[],
    normalizedActivities: NormalizedActivity[],
    rawData: RawEnvironmentalData[],
    baseline: PersonalBaseline,
    comparisons: MultiPeriodComparisons
  ): PerformancePillars {
    const totalKg = Math.round(calculations.reduce((sum, c) => sum + c.result, 0) * 100) / 100;
    const totalTonnes = Math.round((totalKg / 1000) * 100) / 100;
    const currentMonthKg = comparisons.vsPreviousMonth.currentValue;
    const currentMonthTonnes = Math.round((currentMonthKg / 1000) * 100) / 100;

    // Pillar 1: Category Breakdown
    const catTotals = new Map<EmissionFactorCategory, number>();
    calculations.forEach(c => {
      const cat = c.activity.category;
      catTotals.set(cat, (catTotals.get(cat) || 0) + c.result);
    });

    const categoryNames: Record<EmissionFactorCategory, string> = {
      TRANSPORT: 'Transportation',
      ELECTRICITY: 'Electricity',
      COOKING_GAS: 'Cooking Gas',
      WASTE: 'Waste',
      OTHER: 'Other',
    };

    const categoryBreakdown = Array.from(catTotals.entries()).map(([cat, kg]) => {
      const pct = totalKg > 0 ? Math.round((kg / totalKg) * 100) : 0;
      return {
        category: cat,
        name: categoryNames[cat] || cat,
        percentage: pct,
        co2eTonnes: Math.round((kg / 1000) * 100) / 100,
        co2eKg: Math.round(kg * 100) / 100,
      };
    }).sort((a, b) => b.co2eKg - a.co2eKg);

    const top = categoryBreakdown[0];
    const largestContributor = top ? {
      category: top.category,
      name: top.name,
      percentage: top.percentage,
    } : null;

    // Pillar 2: Efficiency
    const elecActivities = normalizedActivities.filter(a => a.category === 'ELECTRICITY');
    const latestElec = elecActivities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
    const monthlyElectricityKwh = latestElec ? latestElec.rawMeasurement : 0;

    const transitActivities = normalizedActivities.filter(a => a.source.includes('transit'));
    const totalCleanTransitJourneys = transitActivities.reduce((sum, a) => sum + (a.rawMeasurement || 0), 0);

    const fuelActivities = normalizedActivities.filter(a => a.category === 'TRANSPORT' && a.subcategory.includes('fuel'));
    const totalFuelLitres = fuelActivities.reduce((sum, a) => sum + (a.rawMeasurement || 0), 0);

    let cleanTransitSharePercent = 0;
    const totalTripEquivalent = totalCleanTransitJourneys + Math.round(totalFuelLitres * 0.75);
    if (totalTripEquivalent > 0) {
      cleanTransitSharePercent = Math.min(100, Math.round((totalCleanTransitJourneys / totalTripEquivalent) * 100));
    }

    let efficiencyRating: 'HIGH' | 'MODERATE' | 'NEEDS_OPTIMIZATION' = 'MODERATE';
    if (cleanTransitSharePercent >= 60 || (monthlyElectricityKwh > 0 && monthlyElectricityKwh <= 200)) {
      efficiencyRating = 'HIGH';
    } else if (monthlyElectricityKwh > 500 || totalFuelLitres > 150) {
      efficiencyRating = 'NEEDS_OPTIMIZATION';
    }

    const efficiencyHighlights: string[] = [];
    if (monthlyElectricityKwh > 0) {
      efficiencyHighlights.push(`Latest monthly electricity: ${monthlyElectricityKwh} kWh`);
    }
    if (totalCleanTransitJourneys > 0) {
      efficiencyHighlights.push(`${totalCleanTransitJourneys} total public transit journeys logged`);
    }
    if (cleanTransitSharePercent > 0) {
      efficiencyHighlights.push(`${cleanTransitSharePercent}% clean transit travel share`);
    }

    // Pillar 3: Improvement
    const isImproving = comparisons.vsBaseline.trendDirection === 'IMPROVED' || comparisons.vsPreviousMonth.trendDirection === 'IMPROVED';
    let statusLabel = 'Consistent Baseline';
    if (comparisons.vsBaseline.trendDirection === 'IMPROVED') {
      statusLabel = `${Math.abs(comparisons.vsBaseline.percentChange)}% Below Baseline`;
    } else if (comparisons.vsBaseline.trendDirection === 'WORSENED') {
      statusLabel = `${Math.abs(comparisons.vsBaseline.percentChange)}% Above Baseline`;
    }

    // Pillar 4: Compliance
    const vehicleRecords = rawData.filter(r => r.category === 'VEHICLE');
    let pucStatus: 'VALID' | 'EXPIRING_SOON' | 'EXPIRED' | 'NOT_APPLICABLE' = 'NOT_APPLICABLE';
    let pucDetails = 'No registered vehicles requiring emissions testing.';
    let fitnessStatus: 'VALID' | 'EXPIRED' | 'NOT_APPLICABLE' = 'NOT_APPLICABLE';
    let fitnessDetails = 'No fitness certificates required.';

    if (vehicleRecords.length > 0) {
      const now = new Date();
      let hasExpiring = false;
      let hasExpired = false;
      let hasValid = false;

      vehicleRecords.forEach(r => {
        const d = r.rawData as any;
        if (d.pucValidUntil) {
          const pucDate = new Date(d.pucValidUntil);
          const daysLeft = (pucDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
          if (daysLeft < 0) hasExpired = true;
          else if (daysLeft <= 60) hasExpiring = true;
          else hasValid = true;
        }
        if (d.fitnessValidUntil) {
          const fcDate = new Date(d.fitnessValidUntil);
          if (fcDate > now) fitnessStatus = 'VALID';
          else fitnessStatus = 'EXPIRED';
          fitnessDetails = `Fitness valid until ${fcDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`;
        }
      });

      if (hasExpired) {
        pucStatus = 'EXPIRED';
        pucDetails = 'PUC certificate has expired. Please renew emissions testing.';
      } else if (hasExpiring) {
        pucStatus = 'EXPIRING_SOON';
        pucDetails = 'PUC certificate expiring in ~6 weeks. Renewal recommended.';
      } else if (hasValid) {
        pucStatus = 'VALID';
        pucDetails = 'All registered vehicles have valid emissions compliance.';
      }
    }

    const allCompliant = pucStatus !== 'EXPIRED' && fitnessStatus !== 'EXPIRED';
    const complianceScoreText = allCompliant ? 'Fully Compliant' : 'Action Required';

    // Pillar 5: Verified Sustainable Actions
    const actions: SustainableActionItem[] = [];
    let totalAvoidedKg = 0;

    normalizedActivities.forEach(a => {
      if (a.subcategory === 'metro_transit' || a.subcategory === 'suburban_rail' || a.subcategory === 'bus_transit') {
        // Average avoided emissions = (0.192 petrol car - transit factor) * distance
        const carEquivalent = a.standardizedMeasurement * 0.192;
        const transitFactor = a.subcategory === 'metro_transit' ? 0.024 : 0.048;
        const actualTransit = a.standardizedMeasurement * transitFactor;
        const saved = Math.max(0, Math.round((carEquivalent - actualTransit) * 100) / 100);
        totalAvoidedKg += saved;

        actions.push({
          id: `act-${a.id}`,
          title: `Public Transit Travel (${a.rawMeasurement} journeys)`,
          category: 'TRANSPORT',
          date: a.timestamp,
          impactAvoidedKg: saved,
          source: a.source,
          description: `Chose ${a.title.split('(')[0]} over private vehicle travel, avoiding approx ${saved} kg CO₂e.`,
        });
      } else if (a.subcategory === 'electric_2w') {
        const saved = Math.round(a.standardizedMeasurement * (0.045 - 0.028) * 100) / 100;
        totalAvoidedKg += saved;
        actions.push({
          id: `act-${a.id}`,
          title: 'Electric Vehicle Commute',
          category: 'TRANSPORT',
          date: a.timestamp,
          impactAvoidedKg: saved,
          source: a.source,
          description: `Zero tailpipe emissions commuting with Electric Two-Wheeler.`,
        });
      }
    });

    return {
      absoluteImpact: {
        totalCo2eTonnes: totalTonnes,
        totalCo2eKg: totalKg,
        currentMonthTonnes,
        currentMonthKg,
        categoryBreakdown,
        largestContributor,
      },
      efficiency: {
        monthlyElectricityKwh,
        cleanTransitSharePercent,
        totalCleanTransitJourneys,
        efficiencyRating,
        efficiencyHighlights,
      },
      improvement: {
        comparisons,
        statusLabel,
        isImproving,
      },
      compliance: {
        pucStatus,
        pucDetails,
        fitnessStatus,
        fitnessDetails,
        allCompliant,
        complianceScoreText,
      },
      verifiedSustainableActions: {
        totalActionsCount: actions.length,
        totalAvoidedCo2eKg: Math.round(totalAvoidedKg * 100) / 100,
        actions,
      },
    };
  }

  /**
   * Evaluate deterministic rule-based insights directly from verified user records.
   */
  generateInsights(
    pillars: PerformancePillars,
    calculations: CalculationResult[],
    normalizedActivities: NormalizedActivity[]
  ): EvidenceBasedInsight[] {
    const insights: EvidenceBasedInsight[] = [];

    // RULE 1: Largest Contributor Insight
    if (pillars.absoluteImpact.largestContributor) {
      const top = pillars.absoluteImpact.largestContributor;
      insights.push({
        id: 'ins_top_contributor',
        ruleId: 'RULE_DOMINANT_CATEGORY',
        type: 'INFORMATIONAL',
        category: top.category,
        title: `Primary impact source: ${top.name}`,
        description: `${top.name} represents ${top.percentage}% of your total carbon footprint across connected records.`,
        evidence: {
          metricName: 'Category Share',
          currentValue: `${top.percentage}%`,
          sourceAuthority: 'Centralized Activity Normalizer',
          timestamp: new Date(),
          rawRecordSummary: `${top.name} accounts for the highest share of emissions.`,
          formulaNote: `Category CO₂e (${pillars.absoluteImpact.categoryBreakdown[0]?.co2eKg} kg) ÷ Total CO₂e (${pillars.absoluteImpact.totalCo2eKg} kg)`,
        },
        importance: 'HIGH',
      });
    }

    // RULE 2: Month-over-Month Trend
    const mom = pillars.improvement.comparisons.vsPreviousMonth;
    if (mom.referenceValue > 0 && mom.deltaValue !== 0) {
      const isDown = mom.trendDirection === 'IMPROVED';
      insights.push({
        id: 'ins_mom_trend',
        ruleId: 'RULE_MOM_DELTA',
        type: isDown ? 'POSITIVE' : 'ATTENTION',
        category: 'ALL',
        title: isDown 
          ? `Emissions reduced by ${Math.abs(mom.percentChange)}% this month`
          : `Emissions increased by ${mom.percentChange}% compared with last month`,
        description: isDown
          ? `Your latest monthly calculated footprint dropped by ${Math.abs(mom.deltaValue)} kg CO₂e compared with the previous month.`
          : `Your latest monthly emissions rose by ${mom.deltaValue} kg CO₂e compared with the prior month.`,
        evidence: {
          metricName: 'Month-over-Month Change',
          currentValue: `${mom.currentValue} kg CO₂e`,
          previousValue: `${mom.referenceValue} kg CO₂e`,
          changePercentage: mom.percentChange,
          sourceAuthority: 'Calculation Engine Monthly Aggregator',
          timestamp: new Date(),
          rawRecordSummary: `Current: ${mom.currentValue} kg vs Previous: ${mom.referenceValue} kg`,
          formulaNote: `(Current Month - Previous Month) / Previous Month × 100`,
        },
        importance: 'HIGH',
      });
    }

    // RULE 3: Electricity Usage Pattern
    const elecActivities = normalizedActivities.filter(a => a.category === 'ELECTRICITY')
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    if (elecActivities.length >= 2) {
      const latestKwh = elecActivities[0].rawMeasurement;
      const prevKwh = elecActivities[1].rawMeasurement;
      const deltaKwh = Math.round((latestKwh - prevKwh) * 10) / 10;
      const isElecDrop = deltaKwh < 0;

      insights.push({
        id: 'ins_electricity_delta',
        ruleId: 'RULE_ELECTRICITY_DELTA',
        type: isElecDrop ? 'POSITIVE' : 'INFORMATIONAL',
        category: 'ELECTRICITY',
        title: isElecDrop
          ? `Electricity consumption decreased by ${Math.abs(deltaKwh)} kWh`
          : `Electricity consumption increased by ${deltaKwh} kWh`,
        description: `Your household consumption was ${latestKwh} kWh in the latest billing period compared to ${prevKwh} kWh in the previous cycle.`,
        evidence: {
          metricName: 'Grid Consumption Delta',
          currentValue: `${latestKwh} kWh`,
          previousValue: `${prevKwh} kWh`,
          changePercentage: Math.round(((latestKwh - prevKwh) / prevKwh) * 100),
          sourceAuthority: 'State Electricity Board Provider Records',
          timestamp: elecActivities[0].timestamp,
          rawRecordSummary: `Latest bill: ${latestKwh} kWh, Previous bill: ${prevKwh} kWh`,
          formulaNote: `Latest Units (${latestKwh} kWh) - Previous Units (${prevKwh} kWh)`,
        },
        importance: 'MEDIUM',
      });
    }

    // RULE 4: Baseline Improvement
    const baseComp = pillars.improvement.comparisons.vsBaseline;
    if (baseComp.referenceValue > 0 && Math.abs(baseComp.percentChange) >= 2) {
      const isBetter = baseComp.trendDirection === 'IMPROVED';
      insights.push({
        id: 'ins_baseline_comparison',
        ruleId: 'RULE_BASELINE_COMPARISON',
        type: isBetter ? 'POSITIVE' : 'INFORMATIONAL',
        category: 'ALL',
        title: isBetter
          ? `Tracking ${Math.abs(baseComp.percentChange)}% below your historical baseline`
          : `Tracking ${baseComp.percentChange}% above your historical baseline`,
        description: `Compared to your 90-day baseline average (${baseComp.referenceValue} kg CO₂e/mo), your current footprint is ${baseComp.currentValue} kg CO₂e.`,
        evidence: {
          metricName: 'Personal Baseline Delta',
          currentValue: `${baseComp.currentValue} kg CO₂e/mo`,
          previousValue: `${baseComp.referenceValue} kg CO₂e/mo (Baseline)`,
          changePercentage: baseComp.percentChange,
          sourceAuthority: 'Personal Baseline Ledger',
          timestamp: new Date(),
          rawRecordSummary: `Current monthly average vs 90-day reference baseline average`,
          formulaNote: `(Current - Baseline Avg) / Baseline Avg × 100`,
        },
        importance: 'HIGH',
      });
    }

    // RULE 5: Compliance Alert
    if (pillars.compliance.pucStatus === 'EXPIRING_SOON') {
      insights.push({
        id: 'ins_puc_expiring',
        ruleId: 'RULE_COMPLIANCE_PUC_EXPIRING',
        type: 'ATTENTION',
        category: 'TRANSPORT',
        title: 'Vehicle PUC certificate expiring soon',
        description: pillars.compliance.pucDetails,
        evidence: {
          metricName: 'Emissions Compliance Validity',
          currentValue: 'Expiring in ~6 weeks',
          sourceAuthority: 'Parivahan Vehicle & PUC Registry',
          timestamp: new Date(),
          rawRecordSummary: 'Certificate expiration detected within 60-day warning threshold.',
        },
        importance: 'HIGH',
      });
    }

    // RULE 6: Verified Sustainable Action Milestones
    if (pillars.verifiedSustainableActions.totalActionsCount > 0) {
      const totalAvoided = pillars.verifiedSustainableActions.totalAvoidedCo2eKg;
      const count = pillars.verifiedSustainableActions.totalActionsCount;
      insights.push({
        id: 'ins_sustainable_actions',
        ruleId: 'RULE_SUSTAINABLE_ACTION_RECOGNITION',
        type: 'POSITIVE',
        category: 'TRANSPORT',
        title: `${count} verified sustainable transit journeys`,
        description: `You logged ${count} public transport journey periods, avoiding an estimated ${totalAvoided} kg CO₂e compared to private car travel.`,
        evidence: {
          metricName: 'Avoided Emissions',
          currentValue: `-${totalAvoided} kg CO₂e avoided`,
          sourceAuthority: 'Urban Transit Network & IEA Factors',
          timestamp: new Date(),
          rawRecordSummary: `${count} transit activity records processed.`,
          formulaNote: `Σ (Car Equivalent km × 0.192) - (Transit km × Transit Factor)`,
        },
        importance: 'MEDIUM',
      });
    }

    return insights;
  }
}

export const environmentalIntelligenceEngine = new EnvironmentalIntelligenceEngine();

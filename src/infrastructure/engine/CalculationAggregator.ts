/**
 * Calculation Aggregator
 * 
 * Aggregates deterministic CalculationResults across timeframes (day, week, month),
 * categories, and data sources for dynamic dashboard analytics.
 */

import type { CalculationResult } from '../../domain/models/CalculationResult';
import type { EmissionFactorCategory } from '../../domain/models/EmissionFactor';

export interface CategoryBreakdownItem {
  category: EmissionFactorCategory;
  name: string;
  co2eKg: number;
  co2eTonnes: number;
  percentage: number;
  color: string;
  activityCount: number;
}

export interface MonthlyTrendItem {
  month: string;      // e.g. "Jan", "Feb"
  monthKey: string;   // e.g. "2026-01"
  co2eKg: number;
  co2eTonnes: number;
  year: number;
}

export interface SourceBreakdownItem {
  sourceId: string;
  sourceName: string;
  co2eKg: number;
  activityCount: number;
  percentage: number;
}

export interface AggregationSummary {
  totalCo2eKg: number;
  totalCo2eTonnes: number;
  currentMonthCo2eKg: number;
  currentMonthCo2eTonnes: number;
  previousMonthCo2eKg: number;
  monthOverMonthTrendPercent: number; // negative is reduction
  biggestContributor: {
    category: EmissionFactorCategory;
    name: string;
    percentage: number;
    co2eTonnes: number;
  } | null;
  categoryBreakdown: CategoryBreakdownItem[];
  monthlyTrend: MonthlyTrendItem[];
  sourceBreakdown: SourceBreakdownItem[];
  totalActivitiesCount: number;
  highConfidencePercentage: number;
}

const CATEGORY_NAMES: Record<EmissionFactorCategory, string> = {
  TRANSPORT: 'Transportation',
  ELECTRICITY: 'Electricity',
  COOKING_GAS: 'Cooking Gas',
  WASTE: 'Waste & Circularity',
  OTHER: 'Other',
};

const CATEGORY_COLORS: Record<EmissionFactorCategory, string> = {
  TRANSPORT: 'var(--color-cl-chart-transport, #ea580c)',
  ELECTRICITY: 'var(--color-cl-chart-energy, #0284c7)',
  COOKING_GAS: 'var(--color-cl-chart-waste, #16a34a)',
  WASTE: '#9333ea',
  OTHER: '#64748b',
};

const SOURCE_NAMES: Record<string, string> = {
  mock_electricity_board: 'State Electricity Board',
  mock_parivahan_vehicle: 'Vehicle Registry (Parivahan)',
  mock_lpg_provider: 'LPG Gas Distributor',
  mock_fuel_station: 'Fuel Station Network',
  mock_metro_transit: 'Metro Transit Authority',
};

export class CalculationAggregator {

  /**
   * Produce comprehensive summary analytics from calculation results.
   */
  summarize(results: CalculationResult[]): AggregationSummary {
    if (results.length === 0) {
      return this.emptySummary();
    }

    const totalCo2eKg = Math.round(results.reduce((acc, r) => acc + r.result, 0) * 100) / 100;
    const totalCo2eTonnes = Math.round((totalCo2eKg / 1000) * 100) / 100;

    // 1. Category Breakdown
    const categoryMap = new Map<EmissionFactorCategory, { kg: number; count: number }>();
    results.forEach(r => {
      const cat = r.activity.category;
      const cur = categoryMap.get(cat) || { kg: 0, count: 0 };
      categoryMap.set(cat, { kg: cur.kg + r.result, count: cur.count + 1 });
    });

    const categoryBreakdown: CategoryBreakdownItem[] = Array.from(categoryMap.entries()).map(([cat, data]) => {
      const kg = Math.round(data.kg * 100) / 100;
      const pct = totalCo2eKg > 0 ? Math.round((kg / totalCo2eKg) * 100) : 0;
      return {
        category: cat,
        name: CATEGORY_NAMES[cat] || cat,
        co2eKg: kg,
        co2eTonnes: Math.round((kg / 1000) * 100) / 100,
        percentage: pct,
        color: CATEGORY_COLORS[cat] || '#64748b',
        activityCount: data.count,
      };
    }).sort((a, b) => b.co2eKg - a.co2eKg);

    // Biggest contributor
    const topCat = categoryBreakdown[0];
    const biggestContributor = topCat ? {
      category: topCat.category,
      name: topCat.name,
      percentage: topCat.percentage,
      co2eTonnes: topCat.co2eTonnes,
    } : null;

    // 2. Monthly Trend Aggregation
    const monthlyMap = new Map<string, { kg: number; date: Date }>();
    results.forEach(r => {
      const dt = new Date(r.activity.timestamp);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const cur = monthlyMap.get(key) || { kg: 0, date: dt };
      monthlyMap.set(key, { kg: cur.kg + r.result, date: dt });
    });

    const sortedMonthKeys = Array.from(monthlyMap.keys()).sort();
    const monthlyTrend: MonthlyTrendItem[] = sortedMonthKeys.map(k => {
      const item = monthlyMap.get(k)!;
      const kg = Math.round(item.kg * 100) / 100;
      return {
        monthKey: k,
        month: item.date.toLocaleDateString('en-IN', { month: 'short' }),
        co2eKg: kg,
        co2eTonnes: Math.round((kg / 1000) * 100) / 100,
        year: item.date.getFullYear(),
      };
    });

    // Current & previous month trend computation
    let currentMonthCo2eKg = totalCo2eKg;
    let previousMonthCo2eKg = 0;
    let monthOverMonthTrendPercent = 0;

    if (monthlyTrend.length >= 2) {
      const latestMonth = monthlyTrend[monthlyTrend.length - 1];
      const prevMonth = monthlyTrend[monthlyTrend.length - 2];
      currentMonthCo2eKg = latestMonth.co2eKg;
      previousMonthCo2eKg = prevMonth.co2eKg;
      if (previousMonthCo2eKg > 0) {
        monthOverMonthTrendPercent = Math.round(((currentMonthCo2eKg - previousMonthCo2eKg) / previousMonthCo2eKg) * 100 * 10) / 10;
      }
    } else if (monthlyTrend.length === 1) {
      currentMonthCo2eKg = monthlyTrend[0].co2eKg;
    }

    // 3. Source Breakdown
    const sourceMap = new Map<string, { kg: number; count: number }>();
    results.forEach(r => {
      const src = r.activity.source;
      const cur = sourceMap.get(src) || { kg: 0, count: 0 };
      sourceMap.set(src, { kg: cur.kg + r.result, count: cur.count + 1 });
    });

    const sourceBreakdown: SourceBreakdownItem[] = Array.from(sourceMap.entries()).map(([src, data]) => {
      const kg = Math.round(data.kg * 100) / 100;
      return {
        sourceId: src,
        sourceName: SOURCE_NAMES[src] || src,
        co2eKg: kg,
        activityCount: data.count,
        percentage: totalCo2eKg > 0 ? Math.round((kg / totalCo2eKg) * 100) : 0,
      };
    }).sort((a, b) => b.co2eKg - a.co2eKg);

    // High confidence ratio
    const highConfCount = results.filter(r => r.provenance.confidence === 'HIGH').length;
    const highConfidencePercentage = Math.round((highConfCount / results.length) * 100);

    return {
      totalCo2eKg,
      totalCo2eTonnes,
      currentMonthCo2eKg,
      currentMonthCo2eTonnes: Math.round((currentMonthCo2eKg / 1000) * 100) / 100,
      previousMonthCo2eKg,
      monthOverMonthTrendPercent,
      biggestContributor,
      categoryBreakdown,
      monthlyTrend,
      sourceBreakdown,
      totalActivitiesCount: results.length,
      highConfidencePercentage,
    };
  }

  private emptySummary(): AggregationSummary {
    return {
      totalCo2eKg: 0,
      totalCo2eTonnes: 0,
      currentMonthCo2eKg: 0,
      currentMonthCo2eTonnes: 0,
      previousMonthCo2eKg: 0,
      monthOverMonthTrendPercent: 0,
      biggestContributor: null,
      categoryBreakdown: [],
      monthlyTrend: [],
      sourceBreakdown: [],
      totalActivitiesCount: 0,
      highConfidencePercentage: 100,
    };
  }
}

export const calculationAggregator = new CalculationAggregator();

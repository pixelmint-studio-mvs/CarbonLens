import React, { createContext, useContext, useState, useMemo } from 'react';
import type { RawEnvironmentalData } from '../domain/ports/DataConnector';
import type { NormalizedActivity } from '../domain/models/NormalizedActivity';
import type { CalculationResult } from '../domain/models/CalculationResult';
import type { EnvironmentalIntelligenceProfile } from '../domain/models/EnvironmentalIntelligence';
import { activityNormalizer } from '../infrastructure/engine/ActivityNormalizer';
import { calculationEngine } from '../infrastructure/engine/CalculationEngine';
import { calculationAggregator, type AggregationSummary } from '../infrastructure/engine/CalculationAggregator';
import { environmentalIntelligenceEngine } from '../infrastructure/engine/EnvironmentalIntelligenceEngine';
import type { EvidenceBasedRecommendation, RecommendationStatus } from '../domain/models/Recommendation';
import { recommendationEngine } from '../infrastructure/engine/RecommendationEngine';

interface RawDataContextType {
  rawData: RawEnvironmentalData[];
  normalizedActivities: NormalizedActivity[];
  calculatedResults: CalculationResult[];
  summary: AggregationSummary;
  intelligence: EnvironmentalIntelligenceProfile;
  recommendations: EvidenceBasedRecommendation[];
  addRawData: (data: RawEnvironmentalData[]) => void;
  clearRawData: () => void;
  updateRecommendationStatus: (id: string, status: RecommendationStatus) => void;
}

const RawDataContext = createContext<RawDataContextType | undefined>(undefined);

// Initial baseline seed data so first-time dashboard visitors see live calculated impact
const INITIAL_RAW_DATA: RawEnvironmentalData[] = [
  {
    id: 'init-elec-1',
    timestamp: new Date(2026, 4, 1),
    sourceId: 'mock_electricity_board',
    category: 'ELECTRICITY',
    consentId: 'consent-seed-01',
    fetchedAt: new Date(),
    rawData: {
      billingPeriodStart: new Date(2026, 3, 1),
      billingPeriodEnd: new Date(2026, 4, 1),
      consumptionKwh: 342,
      meterCategory: 'DOMESTIC',
    }
  },
  {
    id: 'init-elec-2',
    timestamp: new Date(2026, 3, 1),
    sourceId: 'mock_electricity_board',
    category: 'ELECTRICITY',
    consentId: 'consent-seed-01',
    fetchedAt: new Date(),
    rawData: {
      billingPeriodStart: new Date(2026, 2, 1),
      billingPeriodEnd: new Date(2026, 3, 1),
      consumptionKwh: 310,
      meterCategory: 'DOMESTIC',
    }
  },
  {
    id: 'init-fuel-1',
    timestamp: new Date(2026, 4, 15),
    sourceId: 'mock_fuel_station',
    category: 'FUEL',
    consentId: 'consent-seed-02',
    fetchedAt: new Date(),
    rawData: {
      fuelType: 'PETROL',
      quantityLiters: 28.5,
      purchaseDate: new Date(2026, 4, 15),
    }
  },
  {
    id: 'init-fuel-2',
    timestamp: new Date(2026, 4, 2),
    sourceId: 'mock_fuel_station',
    category: 'FUEL',
    consentId: 'consent-seed-02',
    fetchedAt: new Date(),
    rawData: {
      fuelType: 'PETROL',
      quantityLiters: 32.0,
      purchaseDate: new Date(2026, 4, 2),
    }
  },
  {
    id: 'init-lpg-1',
    timestamp: new Date(2026, 3, 20),
    sourceId: 'mock_lpg_provider',
    category: 'LPG',
    consentId: 'consent-seed-03',
    fetchedAt: new Date(),
    rawData: {
      cylinderType: 'DOMESTIC_14_2KG',
      quantityKg: 14.2,
      deliveryDate: new Date(2026, 3, 20),
    }
  },
  {
    id: 'init-transit-1',
    timestamp: new Date(2026, 4, 30),
    sourceId: 'mock_metro_transit',
    category: 'PUBLIC_TRANSPORT',
    consentId: 'consent-seed-04',
    fetchedAt: new Date(),
    rawData: {
      transitSystem: 'Metro',
      journeys: 24,
      totalDistanceKm: 312,
      periodStart: new Date(2026, 4, 1),
      periodEnd: new Date(2026, 4, 30),
    }
  }
];

export function RawDataProvider({ children }: { children: React.ReactNode }) {
  const [rawData, setRawData] = useState<RawEnvironmentalData[]>(INITIAL_RAW_DATA);
  // Store manual recommendation status overrides (e.g. dismissed, completed)
  const [recommendationStatuses, setRecommendationStatuses] = useState<Record<string, RecommendationStatus>>({});

  const addRawData = (data: RawEnvironmentalData[]) => {
    setRawData(prev => {
      // If we are replacing the initial seed data with a real discovery run
      const isInitialSeed = prev.length === INITIAL_RAW_DATA.length && prev.every((r, idx) => r.id === INITIAL_RAW_DATA[idx]?.id);
      const baseList = isInitialSeed ? [] : prev;
      
      const existingIds = new Set(baseList.map(r => r.id));
      const newRecords = data.filter(r => !existingIds.has(r.id));
      return [...baseList, ...newRecords];
    });
  };

  const clearRawData = () => {
    setRawData([]);
    setRecommendationStatuses({});
  };

  const updateRecommendationStatus = (id: string, status: RecommendationStatus) => {
    setRecommendationStatuses(prev => ({ ...prev, [id]: status }));
  };

  // 1. Normalized activities derived dynamically from raw data
  const normalizedActivities = useMemo(() => {
    return activityNormalizer.normalizeMany(rawData);
  }, [rawData]);

  // 2. Deterministic calculations derived from normalized activities
  const calculatedResults = useMemo(() => {
    return calculationEngine.calculateMany(normalizedActivities);
  }, [normalizedActivities]);

  // 3. Multi-dimensional aggregations derived from calculation results
  const summary = useMemo(() => {
    return calculationAggregator.summarize(calculatedResults);
  }, [calculatedResults]);

  // 4. Personal Environmental Intelligence profile (5 pillars, baseline, deterministic insights)
  const intelligence = useMemo(() => {
    return environmentalIntelligenceEngine.synthesize(calculatedResults, normalizedActivities, rawData);
  }, [calculatedResults, normalizedActivities, rawData]);

  // 5. Generate evidence-based recommendations
  const recommendations = useMemo(() => {
    const recs = recommendationEngine.generateRecommendations(intelligence, normalizedActivities);
    // Apply user status overrides
    return recs.map(rec => ({
      ...rec,
      status: recommendationStatuses[rec.id] || rec.status
    }));
  }, [intelligence, normalizedActivities, recommendationStatuses]);

  return (
    <RawDataContext.Provider 
      value={{ 
        rawData, 
        normalizedActivities, 
        calculatedResults, 
        summary, 
        intelligence,
        recommendations,
        addRawData, 
        clearRawData,
        updateRecommendationStatus
      }}
    >
      {children}
    </RawDataContext.Provider>
  );
}

export function useRawData() {
  const context = useContext(RawDataContext);
  if (context === undefined) {
    throw new Error('useRawData must be used within a RawDataProvider');
  }
  return context;
}

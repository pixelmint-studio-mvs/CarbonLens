import { describe, it, expect } from 'vitest';
import { recommendationEngine } from './RecommendationEngine';
import type { EnvironmentalIntelligenceProfile } from '../../domain/models/EnvironmentalIntelligence';
import type { NormalizedActivity } from '../../domain/models/NormalizedActivity';

describe('RecommendationEngine', () => {
  it('generates transport recommendations when transport is largest contributor and high usage', () => {
    const profile: EnvironmentalIntelligenceProfile = {
      pillars: {
        absoluteImpact: { score: 10, trend: 'stable', largestContributor: { category: 'TRANSPORT', totalKg: 200 } },
        efficiency: { score: 10, perActivityAverages: {}, trend: 'stable' },
        improvement: { score: 10, baselineComparison: { isBetter: false, percentChange: 0 }, trend: 'stable' },
        compliance: { score: 10, missingRequirements: [], upcomingRenewals: [], trend: 'stable' },
        actions: { score: 10, totalVerifiedActions: 0, trend: 'stable' }
      },
      baseline: { monthlyAverageKg: 100, categoryAverages: {}, dataPoints: 1, isEstablished: true }
    };

    const activities: NormalizedActivity[] = [
      {
        id: '1', userId: 'u1', category: 'TRANSPORT', subcategory: 'petrol_car',
        title: 'Drive', source: 'app', sourceRecordId: '1', timestamp: new Date(),
        rawMeasurement: 150, rawUnit: 'km', standardizedMeasurement: 150, standardizedUnit: 'km',
        dataConfidence: 'USER_REPORTED', verificationStatus: 'USER_REPORTED', sourceProvenance: { connectorId: 'a', consentId: 'a', fetchedAt: new Date() }
      }
    ];

    const recs = recommendationEngine.generateRecommendations(profile, activities);
    
    const transportRec = recs.find(r => r.category === 'TRANSPORT');
    expect(transportRec).toBeDefined();
    expect(transportRec?.estimatedImpact).toBeGreaterThan(0);
  });

  it('generates electricity recommendations when baseline is high', () => {
    const profile: EnvironmentalIntelligenceProfile = {
      pillars: {
        absoluteImpact: { score: 10, trend: 'stable', largestContributor: { category: 'ELECTRICITY', totalKg: 200 } },
        efficiency: { score: 10, perActivityAverages: {}, trend: 'stable' },
        improvement: { score: 10, baselineComparison: { isBetter: false, percentChange: 0 }, trend: 'stable' },
        compliance: { score: 10, missingRequirements: [], upcomingRenewals: [], trend: 'stable' },
        actions: { score: 10, totalVerifiedActions: 0, trend: 'stable' }
      },
      baseline: { monthlyAverageKg: 300, categoryAverages: { 'ELECTRICITY': 250 }, dataPoints: 1, isEstablished: true }
    };

    const recs = recommendationEngine.generateRecommendations(profile, []);
    
    const elecRec = recs.find(r => r.category === 'ELECTRICITY');
    expect(elecRec).toBeDefined();
    expect(elecRec?.title).toBe('Optimize Home AC Temperature');
  });
});

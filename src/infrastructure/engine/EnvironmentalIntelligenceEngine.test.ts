import { describe, it, expect } from 'vitest';
import { environmentalIntelligenceEngine } from './EnvironmentalIntelligenceEngine';
import { activityNormalizer } from './ActivityNormalizer';
import { calculationEngine } from './CalculationEngine';
import type { 
  ElectricityRecord, 
  FuelRecord, 
  PublicTransportRecord, 
  VehicleRecord 
} from '../../domain/ports/DataConnector';

describe('Personal Environmental Intelligence Engine', () => {
  const rawRecords: any[] = [
    {
      id: 'raw-elec-m1',
      category: 'ELECTRICITY',
      sourceId: 'mock_electricity_board',
      consentId: 'c1',
      timestamp: new Date(2026, 3, 1),
      rawData: {
        billingPeriodStart: new Date(2026, 2, 1),
        billingPeriodEnd: new Date(2026, 3, 1),
        consumptionKwh: 350,
        meterCategory: 'DOMESTIC',
      }
    },
    {
      id: 'raw-elec-m2',
      category: 'ELECTRICITY',
      sourceId: 'mock_electricity_board',
      consentId: 'c1',
      timestamp: new Date(2026, 4, 1),
      rawData: {
        billingPeriodStart: new Date(2026, 3, 1),
        billingPeriodEnd: new Date(2026, 4, 1),
        consumptionKwh: 300,
        meterCategory: 'DOMESTIC',
      }
    },
    {
      id: 'raw-fuel-m2',
      category: 'FUEL',
      sourceId: 'mock_fuel_station',
      consentId: 'c2',
      timestamp: new Date(2026, 4, 15),
      rawData: {
        fuelType: 'PETROL',
        quantityLiters: 30,
        purchaseDate: new Date(2026, 4, 15),
      }
    },
    {
      id: 'raw-transit-m2',
      category: 'PUBLIC_TRANSPORT',
      sourceId: 'mock_metro_transit',
      consentId: 'c3',
      timestamp: new Date(2026, 4, 30),
      rawData: {
        transitSystem: 'Metro',
        journeys: 20,
        totalDistanceKm: 240,
        periodStart: new Date(2026, 4, 1),
        periodEnd: new Date(2026, 4, 30),
      }
    },
    {
      id: 'raw-vehicle-1',
      category: 'VEHICLE',
      sourceId: 'mock_parivahan_vehicle',
      consentId: 'c4',
      timestamp: new Date(2026, 4, 1),
      rawData: {
        vehicleCategory: 'CAR',
        fuelType: 'PETROL',
        registrationState: 'MH',
        pucValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // ~30 days out -> Expiring soon
        fitnessValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      }
    }
  ];

  const normalized = activityNormalizer.normalizeMany(rawRecords);
  const calculations = calculationEngine.calculateMany(normalized);

  it('should synthesize an environmental intelligence profile with 5 distinct pillars', () => {
    const profile = environmentalIntelligenceEngine.synthesize(calculations, normalized, rawRecords);
    
    expect(profile).toBeDefined();
    expect(profile.pillars).toBeDefined();
    
    // Pillar 1: Absolute Impact
    expect(profile.pillars.absoluteImpact.totalCo2eKg).toBeGreaterThan(0);
    expect(profile.pillars.absoluteImpact.largestContributor).toBeDefined();

    // Pillar 2: Efficiency
    expect(profile.pillars.efficiency.monthlyElectricityKwh).toBe(300);
    expect(profile.pillars.efficiency.totalCleanTransitJourneys).toBe(20);

    // Pillar 3: Improvement
    expect(profile.pillars.improvement.comparisons.vsBaseline).toBeDefined();
    expect(profile.pillars.improvement.comparisons.vsPreviousMonth).toBeDefined();

    // Pillar 4: Compliance
    expect(profile.pillars.compliance.pucStatus).toBe('EXPIRING_SOON');
    expect(profile.pillars.compliance.fitnessStatus).toBe('VALID');

    // Pillar 5: Verified Sustainable Actions
    expect(profile.pillars.verifiedSustainableActions.totalActionsCount).toBeGreaterThanOrEqual(1);
    expect(profile.pillars.verifiedSustainableActions.totalAvoidedCo2eKg).toBeGreaterThan(0);
  });

  it('should establish a personal reference baseline', () => {
    const baseline = environmentalIntelligenceEngine.computeBaseline(calculations);
    expect(baseline.totalCo2eKg).toBeGreaterThan(0);
    expect(baseline.monthlyAverageKg).toBeGreaterThan(0);
    expect(baseline.monthlyAverageTonnes).toBeGreaterThan(0);
  });

  it('should generate deterministic, evidence-backed insights', () => {
    const profile = environmentalIntelligenceEngine.synthesize(calculations, normalized, rawRecords);
    const insights = profile.insights;

    expect(insights.length).toBeGreaterThanOrEqual(3);

    // Verify top contributor insight
    const topInsight = insights.find(i => i.ruleId === 'RULE_DOMINANT_CATEGORY');
    expect(topInsight).toBeDefined();
    expect(topInsight?.evidence.metricName).toBe('Category Share');

    // Verify electricity delta insight
    const elecInsight = insights.find(i => i.ruleId === 'RULE_ELECTRICITY_DELTA');
    expect(elecInsight).toBeDefined();
    expect(elecInsight?.title).toContain('decreased by 50 kWh'); // 350 - 300 = 50 kWh drop

    // Verify compliance alert insight
    const compInsight = insights.find(i => i.ruleId === 'RULE_COMPLIANCE_PUC_EXPIRING');
    expect(compInsight).toBeDefined();
    expect(compInsight?.type).toBe('ATTENTION');

    // Verify sustainable action milestone
    const transitInsight = insights.find(i => i.ruleId === 'RULE_SUSTAINABLE_ACTION_RECOGNITION');
    expect(transitInsight).toBeDefined();
    expect(transitInsight?.type).toBe('POSITIVE');
  });
});

import { describe, it, expect } from 'vitest';
import { calculationEngine, CalculationError } from './CalculationEngine';
import { activityNormalizer } from './ActivityNormalizer';
import { calculationAggregator } from './CalculationAggregator';
import { emissionFactorRegistry } from './EmissionFactorRegistry';
import type { 
  ElectricityRecord, 
  FuelRecord, 
  LPGRecord, 
  PublicTransportRecord,
  VehicleRecord 
} from '../../domain/ports/DataConnector';

describe('Accredited Emission Factor Registry', () => {
  it('should contain all required accredited factors', () => {
    const factors = emissionFactorRegistry.getAllFactors();
    expect(factors.length).toBeGreaterThanOrEqual(10);

    const electricityFactor = emissionFactorRegistry.findFactor('ELECTRICITY', 'grid_electricity');
    expect(electricityFactor).toBeDefined();
    expect(electricityFactor?.value).toBe(0.82);
    expect(electricityFactor?.source).toContain('Central Electricity Authority');

    const lpgFactor = emissionFactorRegistry.findFactor('COOKING_GAS', 'domestic_lpg');
    expect(lpgFactor).toBeDefined();
    expect(lpgFactor?.value).toBe(2.98);
    expect(lpgFactor?.source).toContain('IPCC');

    const petrolFuelFactor = emissionFactorRegistry.findFactor('TRANSPORT', 'petrol_fuel');
    expect(petrolFuelFactor).toBeDefined();
    expect(petrolFuelFactor?.value).toBe(2.31);

    const metroFactor = emissionFactorRegistry.findFactor('TRANSPORT', 'metro_transit');
    expect(metroFactor).toBeDefined();
    expect(metroFactor?.value).toBe(0.024);
  });
});

describe('Activity Normalizer', () => {
  it('should normalize electricity records into standardized activities', () => {
    const raw: ElectricityRecord = {
      id: 'test-elec-1',
      category: 'ELECTRICITY',
      sourceId: 'mock_electricity_board',
      consentId: 'consent-123',
      timestamp: new Date(2026, 4, 1),
      fetchedAt: new Date(),
      rawData: {
        billingPeriodStart: new Date(2026, 3, 1),
        billingPeriodEnd: new Date(2026, 4, 1),
        consumptionKwh: 342,
        meterCategory: 'DOMESTIC',
      }
    };

    const norm = activityNormalizer.normalize(raw);
    expect(norm).toBeDefined();
    expect(Array.isArray(norm)).toBe(false);
    
    const single = norm as any;
    expect(single.category).toBe('ELECTRICITY');
    expect(single.subcategory).toBe('grid_electricity');
    expect(single.standardizedMeasurement).toBe(342);
    expect(single.standardizedUnit).toBe('kWh');
    expect(single.dataConfidence).toBe('HIGH');
  });

  it('should normalize fuel records accurately', () => {
    const raw: FuelRecord = {
      id: 'test-fuel-1',
      category: 'FUEL',
      sourceId: 'mock_fuel_station',
      consentId: 'consent-123',
      timestamp: new Date(2026, 4, 15),
      fetchedAt: new Date(),
      rawData: {
        fuelType: 'PETROL',
        quantityLiters: 28.5,
        purchaseDate: new Date(2026, 4, 15),
      }
    };

    const norm = activityNormalizer.normalize(raw) as any;
    expect(norm.category).toBe('TRANSPORT');
    expect(norm.subcategory).toBe('petrol_fuel');
    expect(norm.standardizedMeasurement).toBe(28.5);
    expect(norm.standardizedUnit).toBe('liter');
  });
});

describe('Deterministic Calculation Engine', () => {
  it('should calculate electricity emissions accurately and deterministically', () => {
    const raw: ElectricityRecord = {
      id: 'test-elec-calc',
      category: 'ELECTRICITY',
      sourceId: 'mock_electricity_board',
      consentId: 'consent-123',
      timestamp: new Date(2026, 4, 1),
      fetchedAt: new Date(),
      rawData: {
        billingPeriodStart: new Date(2026, 3, 1),
        billingPeriodEnd: new Date(2026, 4, 1),
        consumptionKwh: 342,
        meterCategory: 'DOMESTIC',
      }
    };

    const norm = activityNormalizer.normalize(raw) as any;
    const calc = calculationEngine.calculate(norm);

    // 342 kWh * 0.82 kg CO2e/kWh = 280.44 kg CO2e
    expect(calc.result).toBe(280.44);
    expect(calc.unit).toBe('kg CO₂e');
    expect(calc.factorId).toBe('ef_india_grid_electricity_2023');
    expect(calc.formula).toContain('342 kWh × 0.82 kg CO₂e/kWh = 280.44 kg CO₂e');
    expect(calc.provenance.factorSource).toBe('Central Electricity Authority (CEA)');
    expect(calc.provenance.confidence).toBe('HIGH');
  });

  it('should calculate LPG emissions accurately', () => {
    const raw: LPGRecord = {
      id: 'test-lpg-calc',
      category: 'LPG',
      sourceId: 'mock_lpg_provider',
      consentId: 'consent-123',
      timestamp: new Date(2026, 3, 20),
      fetchedAt: new Date(),
      rawData: {
        cylinderType: 'DOMESTIC_14_2KG',
        quantityKg: 14.2,
        deliveryDate: new Date(2026, 3, 20),
      }
    };

    const norm = activityNormalizer.normalize(raw) as any;
    const calc = calculationEngine.calculate(norm);

    // 14.2 kg * 2.98 kg CO2e/kg = 42.316 -> 42.32 kg CO2e
    expect(calc.result).toBe(42.32);
    expect(calc.factorId).toBe('ef_global_lpg_kg_2019');
  });

  it('should calculate metro transit emissions accurately', () => {
    const raw: PublicTransportRecord = {
      id: 'test-transit-calc',
      category: 'PUBLIC_TRANSPORT',
      sourceId: 'mock_metro_transit',
      consentId: 'consent-123',
      timestamp: new Date(2026, 4, 30),
      fetchedAt: new Date(),
      rawData: {
        transitSystem: 'Metro',
        journeys: 24,
        totalDistanceKm: 312,
        periodStart: new Date(2026, 4, 1),
        periodEnd: new Date(2026, 4, 30),
      }
    };

    const norm = activityNormalizer.normalize(raw) as any;
    const calc = calculationEngine.calculate(norm);

    // 312 passenger_km * 0.024 kg CO2e/passenger_km = 7.488 -> 7.49 kg CO2e
    expect(calc.result).toBe(7.49);
    expect(calc.factorId).toBe('ef_india_metro_transit_pkm_2023');
  });

  it('should throw an error on negative measurement values', () => {
    const invalidActivity: any = {
      id: 'invalid-1',
      userId: 'usr_001',
      category: 'ELECTRICITY',
      subcategory: 'grid_electricity',
      title: 'Invalid Electricity',
      source: 'test',
      sourceRecordId: 'rec-1',
      timestamp: new Date(),
      rawMeasurement: -50,
      rawUnit: 'kWh',
      standardizedMeasurement: -50,
      standardizedUnit: 'kWh',
      dataConfidence: 'HIGH',
      verificationStatus: 'VERIFIED',
      sourceProvenance: { connectorId: 'test', consentId: 'c1', fetchedAt: new Date() }
    };

    expect(() => calculationEngine.calculate(invalidActivity)).toThrow(CalculationError);
  });
});

describe('Calculation Aggregator', () => {
  it('should correctly aggregate totals, percentages, and categories', () => {
    const rawRecords: any[] = [
      {
        id: 'r1',
        category: 'ELECTRICITY',
        sourceId: 'mock_electricity_board',
        consentId: 'c1',
        timestamp: new Date(2026, 4, 1),
        rawData: { consumptionKwh: 300, billingPeriodStart: new Date(2026, 3, 1), billingPeriodEnd: new Date(2026, 4, 1) }
      },
      {
        id: 'r2',
        category: 'FUEL',
        sourceId: 'mock_fuel_station',
        consentId: 'c2',
        timestamp: new Date(2026, 4, 15),
        rawData: { fuelType: 'PETROL', quantityLiters: 40, purchaseDate: new Date(2026, 4, 15) }
      }
    ];

    const normalized = activityNormalizer.normalizeMany(rawRecords);
    const results = calculationEngine.calculateMany(normalized);
    const summary = calculationAggregator.summarize(results);

    // Elec: 300 * 0.82 = 246 kg CO2e
    // Fuel: 40 * 2.31 = 92.4 kg CO2e
    // Total = 338.4 kg CO2e = 0.34 tCO2e
    expect(summary.totalCo2eKg).toBe(338.4);
    expect(summary.totalCo2eTonnes).toBe(0.34);
    expect(summary.categoryBreakdown.length).toBe(2);
    expect(summary.biggestContributor?.name).toBe('Electricity');
    expect(summary.biggestContributor?.percentage).toBe(73);
  });
});

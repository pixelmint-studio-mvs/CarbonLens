/**
 * Activity Normalizer
 * 
 * Transforms disparate, provider-specific RawEnvironmentalData into 
 * standard NormalizedActivity records for deterministic carbon calculation.
 */

import type { 
  RawEnvironmentalData, 
  ElectricityRecord, 
  VehicleRecord, 
  LPGRecord, 
  FuelRecord, 
  PublicTransportRecord 
} from '../../domain/ports/DataConnector';
import type { NormalizedActivity } from '../../domain/models/NormalizedActivity';

export class ActivityNormalizer {
  
  /**
   * Normalize an array of raw records into standard NormalizedActivities.
   */
  normalizeMany(rawRecords: RawEnvironmentalData[], userId: string = 'usr_001'): NormalizedActivity[] {
    const activities: NormalizedActivity[] = [];
    
    for (const record of rawRecords) {
      const normalized = this.normalize(record, userId);
      if (normalized) {
        if (Array.isArray(normalized)) {
          activities.push(...normalized);
        } else {
          activities.push(normalized);
        }
      }
    }

    return activities;
  }

  /**
   * Normalize a single raw record.
   */
  normalize(record: RawEnvironmentalData, userId: string = 'usr_001'): NormalizedActivity | NormalizedActivity[] | null {
    switch (record.category) {
      case 'ELECTRICITY':
        return this.normalizeElectricity(record as ElectricityRecord, userId);
      
      case 'FUEL':
        return this.normalizeFuel(record as FuelRecord, userId);

      case 'LPG':
        return this.normalizeLPG(record as LPGRecord, userId);

      case 'PUBLIC_TRANSPORT':
        return this.normalizePublicTransport(record as PublicTransportRecord, userId);

      case 'VEHICLE':
        return this.normalizeVehicle(record as VehicleRecord, userId);

      default:
        return null;
    }
  }

  private normalizeElectricity(rec: ElectricityRecord, userId: string): NormalizedActivity {
    const { consumptionKwh, billingPeriodStart, billingPeriodEnd, meterCategory } = rec.rawData;
    const periodLabel = new Date(billingPeriodEnd).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

    return {
      id: `norm-elec-${rec.id}`,
      userId,
      category: 'ELECTRICITY',
      subcategory: 'grid_electricity',
      title: `Grid Electricity (${periodLabel})`,
      source: rec.sourceId,
      sourceRecordId: rec.id,
      timestamp: new Date(billingPeriodEnd),
      rawMeasurement: consumptionKwh,
      rawUnit: 'kWh',
      standardizedMeasurement: consumptionKwh,
      standardizedUnit: 'kWh',
      geographicContext: 'India (National Grid)',
      dataConfidence: 'HIGH',
      verificationStatus: 'VERIFIED',
      sourceProvenance: {
        connectorId: rec.sourceId,
        consentId: rec.consentId,
        fetchedAt: rec.fetchedAt || new Date(),
        providerRecordId: rec.id,
        metadata: { billingPeriodStart, billingPeriodEnd, meterCategory }
      }
    };
  }

  private normalizeFuel(rec: FuelRecord, userId: string): NormalizedActivity {
    const { fuelType, quantityLiters, purchaseDate } = rec.rawData;
    const subcategory = fuelType.toUpperCase() === 'DIESEL' ? 'diesel_fuel' : 'petrol_fuel';
    const dateLabel = new Date(purchaseDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });

    return {
      id: `norm-fuel-${rec.id}`,
      userId,
      category: 'TRANSPORT',
      subcategory,
      title: `${fuelType} Purchase (${dateLabel})`,
      source: rec.sourceId,
      sourceRecordId: rec.id,
      timestamp: new Date(purchaseDate),
      rawMeasurement: quantityLiters,
      rawUnit: 'liter',
      standardizedMeasurement: quantityLiters,
      standardizedUnit: 'liter',
      geographicContext: 'India',
      dataConfidence: 'HIGH',
      verificationStatus: 'VERIFIED',
      sourceProvenance: {
        connectorId: rec.sourceId,
        consentId: rec.consentId,
        fetchedAt: rec.fetchedAt || new Date(),
        providerRecordId: rec.id,
        metadata: { fuelType, purchaseDate }
      }
    };
  }

  private normalizeLPG(rec: LPGRecord, userId: string): NormalizedActivity {
    const { cylinderType, quantityKg, deliveryDate } = rec.rawData;
    const dateLabel = new Date(deliveryDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });

    return {
      id: `norm-lpg-${rec.id}`,
      userId,
      category: 'COOKING_GAS',
      subcategory: 'domestic_lpg',
      title: `LPG Cylinder Refill (${dateLabel})`,
      source: rec.sourceId,
      sourceRecordId: rec.id,
      timestamp: new Date(deliveryDate),
      rawMeasurement: quantityKg,
      rawUnit: 'kg',
      standardizedMeasurement: quantityKg,
      standardizedUnit: 'kg',
      geographicContext: 'India',
      dataConfidence: 'HIGH',
      verificationStatus: 'VERIFIED',
      sourceProvenance: {
        connectorId: rec.sourceId,
        consentId: rec.consentId,
        fetchedAt: rec.fetchedAt || new Date(),
        providerRecordId: rec.id,
        metadata: { cylinderType, deliveryDate }
      }
    };
  }

  private normalizePublicTransport(rec: PublicTransportRecord, userId: string): NormalizedActivity {
    const { transitSystem, journeys, totalDistanceKm, periodEnd } = rec.rawData;
    
    let subcategory = 'metro_transit';
    if (transitSystem.toLowerCase().includes('bus')) {
      subcategory = 'bus_transit';
    } else if (transitSystem.toLowerCase().includes('rail')) {
      subcategory = 'suburban_rail';
    }

    const distance = totalDistanceKm || journeys * (subcategory === 'bus_transit' ? 8 : 15);
    const monthLabel = new Date(periodEnd).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

    return {
      id: `norm-transit-${rec.id}`,
      userId,
      category: 'TRANSPORT',
      subcategory,
      title: `${transitSystem} Travel (${journeys} trips, ${monthLabel})`,
      source: rec.sourceId,
      sourceRecordId: rec.id,
      timestamp: new Date(periodEnd),
      rawMeasurement: journeys,
      rawUnit: 'trips',
      standardizedMeasurement: distance,
      standardizedUnit: 'passenger_km',
      geographicContext: 'Urban Transit Network',
      dataConfidence: 'HIGH',
      verificationStatus: 'VERIFIED',
      sourceProvenance: {
        connectorId: rec.sourceId,
        consentId: rec.consentId,
        fetchedAt: rec.fetchedAt || new Date(),
        providerRecordId: rec.id,
        metadata: { transitSystem, journeys, totalDistanceKm, periodEnd }
      }
    };
  }

  private normalizeVehicle(rec: VehicleRecord, userId: string): NormalizedActivity {
    const { vehicleCategory, fuelType, registrationState, pucValidUntil, fitnessValidUntil } = rec.rawData;
    
    let subcategory = 'petrol_car';
    if (vehicleCategory === '2W') {
      subcategory = fuelType === 'ELECTRIC' ? 'electric_2w' : 'petrol_2w';
    } else if (fuelType === 'DIESEL') {
      subcategory = 'diesel_car';
    }

    // Default baseline monthly mileage estimate for registered vehicle if no direct telemetry exists
    const monthlyKm = vehicleCategory === 'CAR' ? 450 : 250;

    return {
      id: `norm-veh-${rec.id}`,
      userId,
      category: 'TRANSPORT',
      subcategory,
      title: `Registered Vehicle (${fuelType} ${vehicleCategory === '2W' ? 'Two-Wheeler' : 'Car'})`,
      source: rec.sourceId,
      sourceRecordId: rec.id,
      timestamp: new Date(rec.timestamp),
      rawMeasurement: 1,
      rawUnit: 'vehicle',
      standardizedMeasurement: monthlyKm,
      standardizedUnit: 'km',
      geographicContext: registrationState ? `State: ${registrationState}` : 'India',
      dataConfidence: 'MEDIUM',
      verificationStatus: 'VERIFIED',
      sourceProvenance: {
        connectorId: rec.sourceId,
        consentId: rec.consentId,
        fetchedAt: rec.fetchedAt || new Date(),
        providerRecordId: rec.id,
        metadata: { vehicleCategory, fuelType, registrationState, pucValidUntil, fitnessValidUntil }
      }
    };
  }
}

export const activityNormalizer = new ActivityNormalizer();

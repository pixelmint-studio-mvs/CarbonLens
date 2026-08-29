/**
 * Normalized Environmental Activity Model
 * 
 * Standardized activity record transformed from diverse raw provider records.
 * Serves as the immutable input into the calculation engine.
 */

import type { EmissionFactorCategory } from './EmissionFactor';

export type DataConfidenceLevel = 'HIGH' | 'MEDIUM' | 'ESTIMATED' | 'VERIFIED' | 'SOURCE_REPORTED' | 'USER_REPORTED';
export type VerificationStatus = 'VERIFIED' | 'SOURCE_REPORTED' | 'USER_REPORTED' | 'ESTIMATED' | 'SELF_REPORTED' | 'DERIVED';

export interface SourceProvenance {
  connectorId: string;
  consentId: string;
  fetchedAt: Date;
  providerRecordId?: string;
  metadata?: Record<string, unknown>;
}

export interface NormalizedActivity {
  /** Unique normalized activity ID */
  id: string;
  
  /** CarbonLens internal user ID */
  userId: string;
  
  /** Top-level environmental domain */
  category: EmissionFactorCategory;
  
  /** Activity sub-type for exact emission factor matching */
  subcategory: string;
  
  /** Friendly title / description */
  title: string;
  
  /** Originating data source name */
  source: string;
  
  /** Reference ID from the provider */
  sourceRecordId: string;
  
  /** Event date or billing period end date */
  timestamp: Date;
  
  /** Original measurement as recorded by provider */
  rawMeasurement: number;
  rawUnit: string;
  
  /** Measurement standardized for emission factor multiplication */
  standardizedMeasurement: number;
  standardizedUnit: string;
  
  /** Geographic context where activity occurred */
  geographicContext?: string;
  
  /** Reliability and certainty rating of the data */
  dataConfidence: DataConfidenceLevel;
  
  /** Provenance verification level */
  verificationStatus: VerificationStatus;
  
  /** Full source traceability back to connector and consent */
  sourceProvenance: SourceProvenance;
}

export type ConsentStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED' | 'PENDING' | 'DISCONNECTED';

/**
 * Represents a single record in the Consent Ledger.
 * Every data connection MUST have an associated active Consent record.
 */
export interface Consent {
  id: string;
  userId: string; // Link to internal User ID
  dataSourceId: string; // Identifier for the connector (e.g., 'parivahan_puc')
  
  dataCategories: string[]; // e.g., ['vehicle_class', 'puc_validity']
  purpose: string; // Human-readable explanation of why this is needed
  
  consentTimestamp: Date;
  expirationDate?: Date; // Optional: Some consents may be time-bound
  
  status: ConsentStatus;
  revocationTimestamp?: Date; // Set when status becomes REVOKED
}

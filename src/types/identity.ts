// ─── Identity & Consent Types ────────────────────────────────

export type ConsentStatus = 'granted' | 'pending' | 'denied' | 'revoked';

export interface DataSourceConsent {
  sourceId: string;
  sourceName: string;
  status: ConsentStatus;
  grantedAt?: string;
  revokedAt?: string;
  scope: string[];
}

export interface IdentityState {
  verified: boolean;
  verifiedAt?: string;
  consents: DataSourceConsent[];
  /** Demo label — always true in prototype */
  isDemo: boolean;
}

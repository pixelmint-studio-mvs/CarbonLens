import type { EnvironmentalActivity } from '../models/EnvironmentalActivity';
import type { RawEnvironmentalData } from '../ports/DataConnector';
import type { User } from '../models/User';

export interface LedgerSummary {
  totalAbsoluteImpactKgCo2e: number;
  overallComplianceStatus: 'GOOD' | 'ATTENTION_NEEDED' | 'CRITICAL';
  sustainableActionsCount: number;
}

/**
 * Personal Environmental Ledger.
 * Responsible for recording validated activities and providing aggregate analytics.
 */
export interface EnvironmentalLedger {
  /**
   * Process normalized data through the engine and record the resulting activity in the ledger.
   */
  recordActivity(
    user: User, 
    data: RawEnvironmentalData, 
    consentId: string
  ): Promise<EnvironmentalActivity>;

  /**
   * Fetch the chronological log of activities for a user.
   */
  getActivities(user: User, limit?: number): Promise<EnvironmentalActivity[]>;

  /**
   * Generate an analytical summary of the user's ledger over a timeframe.
   */
  generateSummary(user: User, dateRange?: { start: Date; end: Date }): Promise<LedgerSummary>;
}

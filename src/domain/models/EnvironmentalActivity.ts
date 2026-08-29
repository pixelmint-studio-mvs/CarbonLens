export type ComplianceStatus = 'COMPLIANT' | 'NON_COMPLIANT' | 'WARNING' | 'NOT_APPLICABLE' | 'UNKNOWN';

export type ActivityCategory = 'ELECTRICITY' | 'TRANSPORT' | 'COOKING_GAS' | 'WASTE';

/**
 * Represents an environmental event or a block of consumption over a period.
 * Does NOT apply moral judgements, strictly quantifies metrics and context.
 */
export interface EnvironmentalActivity {
  id: string;
  userId: string;
  consentId: string; // The consent that authorized the data creation
  
  category: ActivityCategory;
  timestamp: Date; // When the activity occurred (or billing period end)
  
  // Absolute Impact
  absoluteImpactKgCo2e: number; 
  
  // Efficiency Context (e.g., per capita, per km)
  efficiencyMetric?: number;
  efficiencyUnit?: string;
  
  // Compliance Context
  complianceStatus: ComplianceStatus;
  complianceNotes?: string; // e.g., "PUC expires in 5 days"
  
  // Positive Action Tracking
  isVerifiedSustainableBehaviour: boolean;
  sustainableBehaviourDetails?: string; // e.g., "Used public transit for 30 days"
  
  // Audit Trail
  dataSourceId: string;
  calculatedAt: Date;
}

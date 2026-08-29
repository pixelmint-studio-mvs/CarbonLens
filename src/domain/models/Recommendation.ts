import type { EmissionFactorCategory } from './EmissionFactor';

export type RecommendationStatus = 'NEW' | 'ACCEPTED' | 'COMPLETED' | 'DISMISSED';
export type RecommendationConfidence = 'HIGH' | 'MEDIUM';

export interface EvidenceBasedRecommendation {
  id: string;
  category: EmissionFactorCategory | 'ALL';
  status: RecommendationStatus;
  
  /** Short, actionable title */
  title: string;
  
  /** The deterministic problem or insight driving this recommendation */
  problem: string;
  
  /** Evidence directly traceable to the user's data */
  evidence: string;
  
  /** The specific action the user should take */
  recommendedAction: string;
  
  /** Estimated impact based on calculations */
  estimatedImpact: number;
  
  /** The unit of the impact, usually kg CO₂e */
  impactUnit: 'kg CO₂e';
  
  /** The confidence in the estimated impact */
  confidence: RecommendationConfidence;
  
  /** Date this recommendation was generated */
  generatedAt: Date;
}

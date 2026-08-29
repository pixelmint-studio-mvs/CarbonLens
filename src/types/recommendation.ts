import type { EmissionCategory } from './carbon';

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: EmissionCategory;
  estimatedImpact: number;  // kg CO₂e saved per month
  difficulty: 'easy' | 'medium' | 'hard';
  timeframe: string;
  status: 'new' | 'in_progress' | 'completed' | 'dismissed';
  tags: string[];
}

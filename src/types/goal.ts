import type { EmissionCategory } from './carbon';

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: EmissionCategory | 'overall';
  targetReduction: number;     // % reduction target
  currentProgress: number;     // % achieved
  startDate: string;
  targetDate: string;
  milestones: GoalMilestone[];
  status: 'active' | 'completed' | 'paused';
}

export interface GoalMilestone {
  id: string;
  title: string;
  targetValue: number;
  currentValue: number;
  completed: boolean;
}

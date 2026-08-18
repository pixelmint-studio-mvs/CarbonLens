import type { CarbonProfile, CarbonInsight } from './carbon';

export interface DashboardData {
  profile: CarbonProfile;
  insights: CarbonInsight[];
  quickActions: QuickAction[];
  streaks: StreakData;
}

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  estimatedImpact: number;  // kg CO₂e saved
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

export interface StreakData {
  currentStreak: number;   // days
  longestStreak: number;
  totalActivities: number;
}

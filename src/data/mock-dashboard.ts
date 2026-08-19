import type { CarbonProfile, CarbonInsight } from '../types/carbon';
import type { DashboardData, QuickAction } from '../types/dashboard';

export const mockCarbonProfile: CarbonProfile = {
  totalFootprint: 2840,        // kg CO₂e per month
  carbonScore: 72,
  scoreLabel: 'Good',
  trend: -8.4,                 // 8.4% reduction
  topSource: 'transport',
  breakdown: [
    {
      category: 'transport',
      label: 'Transportation',
      value: 1477,
      percentage: 52,
      trend: -5.2,
    },
    {
      category: 'energy',
      label: 'Energy',
      value: 795,
      percentage: 28,
      trend: -12.1,
    },
    {
      category: 'waste',
      label: 'Waste',
      value: 341,
      percentage: 12,
      trend: -3.8,
    },
    {
      category: 'other',
      label: 'Other',
      value: 227,
      percentage: 8,
      trend: 1.2,
    },
  ],
  monthlyTrend: [
    { month: 'Jan', value: 3420, year: 2026 },
    { month: 'Feb', value: 3280, year: 2026 },
    { month: 'Mar', value: 3150, year: 2026 },
    { month: 'Apr', value: 3090, year: 2026 },
    { month: 'May', value: 2980, year: 2026 },
    { month: 'Jun', value: 3100, year: 2026 },
    { month: 'Jul', value: 3010, year: 2026 },
    { month: 'Aug', value: 2840, year: 2026 },
  ],
};

export const mockInsights: CarbonInsight[] = [
  {
    id: 'ins_001',
    type: 'negative',
    title: 'Transportation is your largest emission source',
    description:
      'At 52% of your total footprint, transportation accounts for more than half of your monthly emissions. This is primarily driven by daily car commutes.',
    category: 'transport',
    impact: 1477,
    priority: 'high',
  },
  {
    id: 'ins_002',
    type: 'positive',
    title: 'Energy usage decreased by 12.1%',
    description:
      'Your energy-related emissions dropped significantly this month. This could be due to seasonal changes or improved habits.',
    category: 'energy',
    impact: 108,
    priority: 'medium',
  },
  {
    id: 'ins_003',
    type: 'suggestion',
    title: 'Switch 2 weekly car trips to public transport',
    description:
      'Based on your commute patterns, replacing just two car trips per week with public transport could reduce your monthly footprint by approximately 120 kg CO₂e.',
    category: 'transport',
    impact: 120,
    priority: 'high',
  },
];

export const mockQuickActions: QuickAction[] = [
  {
    id: 'qa_001',
    title: 'Log today\'s commute',
    description: 'Track your transportation to improve accuracy',
    estimatedImpact: 0,
    difficulty: 'easy',
    category: 'transport',
  },
  {
    id: 'qa_002',
    title: 'Try public transport this week',
    description: 'Replace one car trip with bus or metro',
    estimatedImpact: 15,
    difficulty: 'easy',
    category: 'transport',
  },
  {
    id: 'qa_003',
    title: 'Check energy usage',
    description: 'Review this month\'s electricity consumption',
    estimatedImpact: 0,
    difficulty: 'easy',
    category: 'energy',
  },
];

export const mockDashboardData: DashboardData = {
  profile: mockCarbonProfile,
  insights: mockInsights,
  quickActions: mockQuickActions,
  streaks: {
    currentStreak: 12,
    longestStreak: 28,
    totalActivities: 156,
  },
};

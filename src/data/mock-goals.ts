import type { Goal } from '../types/goal';

export const mockGoals: Goal[] = [
  {
    id: 'goal_001',
    title: 'Reduce overall footprint by 20%',
    description: 'Achieve a 20% reduction in total monthly carbon footprint compared to your baseline.',
    category: 'overall',
    targetReduction: 20,
    currentProgress: 68,
    startDate: '2026-06-01',
    targetDate: '2026-12-31',
    status: 'active',
    milestones: [
      { id: 'ms_001', title: '5% reduction', targetValue: 5, currentValue: 5, completed: true },
      { id: 'ms_002', title: '10% reduction', targetValue: 10, currentValue: 10, completed: true },
      { id: 'ms_003', title: '15% reduction', targetValue: 15, currentValue: 13.6, completed: false },
      { id: 'ms_004', title: '20% reduction', targetValue: 20, currentValue: 0, completed: false },
    ],
  },
  {
    id: 'goal_002',
    title: 'Zero car commutes per week',
    description: 'Switch entirely to public transport, cycling, or walking for your daily commute.',
    category: 'transport',
    targetReduction: 100,
    currentProgress: 40,
    startDate: '2026-07-01',
    targetDate: '2026-09-30',
    status: 'active',
    milestones: [
      { id: 'ms_005', title: 'Replace 1 trip/week', targetValue: 1, currentValue: 1, completed: true },
      { id: 'ms_006', title: 'Replace 3 trips/week', targetValue: 3, currentValue: 2, completed: false },
      { id: 'ms_007', title: 'Full switch', targetValue: 5, currentValue: 0, completed: false },
    ],
  },
  {
    id: 'goal_003',
    title: 'Reduce energy waste by 15%',
    description: 'Lower home energy consumption through efficiency improvements and behavioral changes.',
    category: 'energy',
    targetReduction: 15,
    currentProgress: 80,
    startDate: '2026-06-15',
    targetDate: '2026-10-31',
    status: 'active',
    milestones: [
      { id: 'ms_008', title: 'LED conversion', targetValue: 100, currentValue: 100, completed: true },
      { id: 'ms_009', title: 'AC optimization', targetValue: 100, currentValue: 80, completed: false },
      { id: 'ms_010', title: 'Standby power audit', targetValue: 100, currentValue: 60, completed: false },
    ],
  },
];

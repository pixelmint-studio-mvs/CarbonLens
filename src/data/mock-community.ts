import type { CommunityStats, CommunityChallenge } from '../types/community';

export const mockCommunityStats: CommunityStats = {
  totalMembers: 2847,
  totalCO2Saved: 48200,        // kg
  activeGoals: 1523,
  topAction: 'Public transport adoption',
  weeklyLeaderboard: [
    { rank: 1, displayName: 'GreenCommuter', co2Saved: 42, streak: 30 },
    { rank: 2, displayName: 'EcoWarrior_BLR', co2Saved: 38, streak: 22 },
    { rank: 3, displayName: 'SustainableAnas', co2Saved: 35, streak: 12 },
    { rank: 4, displayName: 'CarbonCutter', co2Saved: 31, streak: 18 },
    { rank: 5, displayName: 'CleanEnergy_22', co2Saved: 28, streak: 9 },
  ],
};

export const mockChallenges: CommunityChallenge[] = [
  {
    id: 'ch_001',
    title: 'Bangalore Carbon Down Challenge',
    description: 'Join 500+ Bangaloreans in reducing collective transport emissions by 10 tonnes this month.',
    participants: 523,
    targetCO2: 10000,
    currentCO2: 6800,
    startDate: '2026-08-01',
    endDate: '2026-08-31',
    status: 'active',
  },
  {
    id: 'ch_002',
    title: 'Zero Waste Week',
    description: 'Challenge yourself to produce zero landfill waste for an entire week.',
    participants: 189,
    targetCO2: 2000,
    currentCO2: 1420,
    startDate: '2026-08-12',
    endDate: '2026-08-19',
    status: 'active',
  },
];

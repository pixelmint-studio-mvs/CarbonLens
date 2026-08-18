export interface CommunityStats {
  totalMembers: number;
  totalCO2Saved: number;        // kg CO₂e
  activeGoals: number;
  topAction: string;
  weeklyLeaderboard: LeaderboardEntry[];
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;         // Anonymized
  co2Saved: number;            // kg CO₂e this period
  streak: number;
  avatar?: string;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  participants: number;
  targetCO2: number;           // kg CO₂e collective goal
  currentCO2: number;          // kg CO₂e achieved
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'active' | 'completed';
}

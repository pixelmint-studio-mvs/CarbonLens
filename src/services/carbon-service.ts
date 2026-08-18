/**
 * CarbonService — Service interface for carbon data.
 *
 * Phase 1: Returns mock data.
 * Phase 2: Swap implementation to FastAPI/Supabase calls.
 *
 * Components consume this via hooks, never directly.
 */

import type { CarbonProfile, CarbonActivity, CarbonInsight } from '@/types/carbon';
import type { DashboardData } from '@/types/dashboard';
import type { Recommendation } from '@/types/recommendation';
import type { Goal } from '@/types/goal';
import { mockDashboardData, mockCarbonProfile, mockInsights } from '@/data/mock-dashboard';
import { mockActivities } from '@/data/mock-activities';
import { mockRecommendations } from '@/data/mock-recommendations';
import { mockGoals } from '@/data/mock-goals';

// Simulate network delay for realistic loading states
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface ICarbonService {
  getDashboardData(): Promise<DashboardData>;
  getCarbonProfile(): Promise<CarbonProfile>;
  getActivities(): Promise<CarbonActivity[]>;
  getInsights(): Promise<CarbonInsight[]>;
  getRecommendations(): Promise<Recommendation[]>;
  getGoals(): Promise<Goal[]>;
}

class MockCarbonService implements ICarbonService {
  async getDashboardData(): Promise<DashboardData> {
    await delay(600);
    return mockDashboardData;
  }

  async getCarbonProfile(): Promise<CarbonProfile> {
    await delay(400);
    return mockCarbonProfile;
  }

  async getActivities(): Promise<CarbonActivity[]> {
    await delay(500);
    return mockActivities;
  }

  async getInsights(): Promise<CarbonInsight[]> {
    await delay(400);
    return mockInsights;
  }

  async getRecommendations(): Promise<Recommendation[]> {
    await delay(500);
    return mockRecommendations;
  }

  async getGoals(): Promise<Goal[]> {
    await delay(400);
    return mockGoals;
  }
}

// Export singleton — Phase 2 will swap this for a real implementation
export const carbonService: ICarbonService = new MockCarbonService();

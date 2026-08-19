// ─── User Types ──────────────────────────────────────────────

export type UserRole = 'individual' | 'org_admin' | 'city_admin' | 'admin';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
  role: UserRole;
  location: string;
  householdSize: number;
  joinedDate: string;
  onboardingComplete: boolean;
  preferences: UserPreferences;
}

export interface UserPreferences {
  notifications: boolean;
  weeklyReport: boolean;
  publicProfile: boolean;
  measurementUnit: 'metric' | 'imperial';
}

// ─── Onboarding ──────────────────────────────────────────────

export interface OnboardingData {
  // Step 2: Profile
  fullName: string;
  location: string;
  householdSize: number;

  // Step 3: Transport
  primaryTransport: string;
  carUsagePerWeek: number;
  publicTransportPerWeek: number;
  flightsPerYear: number;

  // Step 4: Energy
  homeType: string;
  heatingSource: string;
  hasRenewable: boolean;
  electricityUsage: 'low' | 'medium' | 'high';

  // Step 5: Waste
  recyclingFrequency: 'always' | 'sometimes' | 'rarely' | 'never';
  composting: boolean;
  foodWasteLevel: 'low' | 'medium' | 'high';

  // Step 6: Goals
  sustainabilityGoals: string[];
}

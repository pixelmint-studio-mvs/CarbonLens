import type { UserProfile } from '../types/user';

export const mockUser: UserProfile = {
  id: 'usr_001',
  fullName: 'Anas Rahman',
  email: 'anas@example.com',
  role: 'individual',
  location: 'Bangalore, India',
  householdSize: 3,
  joinedDate: '2026-06-15',
  onboardingComplete: true,
  preferences: {
    notifications: true,
    weeklyReport: true,
    publicProfile: false,
    measurementUnit: 'metric',
  },
};

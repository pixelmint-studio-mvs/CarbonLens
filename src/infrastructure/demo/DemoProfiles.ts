/**
 * Demo Profile System
 * 
 * Defines preset user profiles for demonstrating different environmental
 * usage patterns. The active profile is read by mock connectors to return
 * profile-specific data through the existing pipeline.
 */

export type DemoProfileId = 'high_vehicle' | 'sustainable_commuter' | 'high_household' | 'low_impact';

export interface DemoProfile {
  id: DemoProfileId;
  name: string;
  subtitle: string;
  description: string;
  mockAadhaar: string;
  highlights: string[];
}

export const DEMO_PROFILES: DemoProfile[] = [
  {
    id: 'high_vehicle',
    name: 'High Vehicle Usage',
    subtitle: 'Transportation-heavy profile',
    description: 'High personal vehicle and fuel consumption with moderate household energy usage.',
    mockAadhaar: '9876 5432 1001',
    highlights: ['2 petrol vehicles', 'Frequent fuel purchases', 'Low public transport'],
  },
  {
    id: 'sustainable_commuter',
    name: 'Sustainable Commuter',
    subtitle: 'Public transport focused',
    description: 'Higher public transport usage with an electric vehicle and lower fuel consumption.',
    mockAadhaar: '9876 5432 1002',
    highlights: ['Electric two-wheeler', 'Frequent metro & bus', 'Low fuel usage'],
  },
  {
    id: 'high_household',
    name: 'High Household Consumption',
    subtitle: 'Energy-intensive household',
    description: 'High electricity and household energy usage with moderate transportation.',
    mockAadhaar: '9876 5432 1003',
    highlights: ['600–900 kWh months', 'Frequent LPG deliveries', 'One petrol car'],
  },
  {
    id: 'low_impact',
    name: 'Low-Impact User',
    subtitle: 'Minimal environmental footprint',
    description: 'No personal vehicle, low electricity consumption, and frequent public transit use.',
    mockAadhaar: '9876 5432 1004',
    highlights: ['No personal vehicle', 'Low electricity', 'Some providers return no data'],
  },
];

/**
 * Singleton store for the currently active demo profile.
 * Mock connectors read this to determine what data to return.
 */
class DemoProfileStore {
  private currentProfileId: DemoProfileId | null = null;

  setProfile(id: DemoProfileId | null) {
    this.currentProfileId = id;
  }

  getProfile(): DemoProfileId | null {
    return this.currentProfileId;
  }

  clear() {
    this.currentProfileId = null;
  }
}

export const demoProfileStore = new DemoProfileStore();

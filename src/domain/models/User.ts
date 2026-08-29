export type UserRole = 'CITIZEN' | 'BUSINESS_OWNER' | 'ADMIN';

/**
 * CarbonLens internal user identity model.
 * Note: External identifiers (like Aadhaar) are NEVER used as primary keys.
 */
export interface User {
  id: string; // Internal UUID
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  
  // Optional profile data (separated from core identity)
  profile?: UserProfile;
}

export interface UserProfile {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  regionCode?: string; // e.g., 'IN-KA' for Karnataka
}

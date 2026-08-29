import type { User } from '../models/User';

export interface AuthenticationResult {
  success: boolean;
  user?: User;
  error?: string;
}

/**
 * Identity Abstraction Layer.
 * Decouples CarbonLens from specific external auth providers (like Aadhaar).
 */
export interface IdentityProvider {
  /**
   * Uniquely identifies the provider implementation (e.g., 'EMAIL_OTP', 'MOCK_AUTH').
   */
  getProviderId(): string;

  /**
   * Authenticate a user and map them to a CarbonLens internal User ID.
   */
  authenticate(credentials: Record<string, any>): Promise<AuthenticationResult>;

  /**
   * Verify an active session.
   */
  verifySession(token: string): Promise<AuthenticationResult>;

  /**
   * Revoke session.
   */
  logout(token: string): Promise<void>;
}

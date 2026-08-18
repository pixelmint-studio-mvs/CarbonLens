/**
 * AuthService — Authentication interface.
 *
 * Phase 1: Mock auth (always succeeds).
 * Phase 2: Swap to Supabase Auth.
 */

import type { UserProfile } from '@/types/user';
import { mockUser } from '@/data/mock-user';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface IAuthService {
  login(email: string, password: string): Promise<UserProfile>;
  register(name: string, email: string, password: string): Promise<UserProfile>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<UserProfile | null>;
  resetPassword(email: string): Promise<void>;
}

class MockAuthService implements IAuthService {
  private isAuthenticated = false;

  async login(_email: string, _password: string): Promise<UserProfile> {
    await delay(800);
    this.isAuthenticated = true;
    return mockUser;
  }

  async register(_name: string, _email: string, _password: string): Promise<UserProfile> {
    await delay(1000);
    this.isAuthenticated = true;
    return mockUser;
  }

  async logout(): Promise<void> {
    await delay(300);
    this.isAuthenticated = false;
  }

  async getCurrentUser(): Promise<UserProfile | null> {
    await delay(200);
    return this.isAuthenticated ? mockUser : null;
  }

  async resetPassword(_email: string): Promise<void> {
    await delay(600);
  }
}

export const authService: IAuthService = new MockAuthService();

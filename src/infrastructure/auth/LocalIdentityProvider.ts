import type { IdentityProvider, AuthenticationResult } from '../../domain/ports/IdentityProvider';
import type { User, UserRole } from '../../domain/models/User';

/**
 * Mock local identity provider to satisfy Phase 1 authentication.
 * Uses a simple in-memory map of users for development purposes.
 */
export class LocalIdentityProvider implements IdentityProvider {
  // In-memory mock database
  private users: Map<string, User> = new Map();
  private passwords: Map<string, string> = new Map(); // email -> password
  private sessions: Map<string, string> = new Map(); // token -> userId

  constructor() {
    // Seed a mock user
    const mockId = 'user-1234';
    this.users.set(mockId, {
      id: mockId,
      role: 'CITIZEN' as UserRole,
      createdAt: new Date('2023-01-01T00:00:00Z'),
      updatedAt: new Date('2023-01-01T00:00:00Z'),
      profile: {
        firstName: 'Anas',
        lastName: 'Ahmed',
        email: 'anas@example.com',
      }
    });
    this.passwords.set('anas@example.com', 'password123');
  }

  getProviderId(): string {
    return 'LOCAL_AUTH';
  }

  async authenticate(credentials: Record<string, any>): Promise<AuthenticationResult> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 600));

    const { email, password } = credentials;
    
    if (!email || !password) {
      return { success: false, error: 'Email and password are required' };
    }

    const expectedPassword = this.passwords.get(email);
    if (expectedPassword && expectedPassword === password) {
      // Find user by email
      const user = Array.from(this.users.values()).find(u => u.profile?.email === email);
      if (user) {
        // Generate a mock session token
        const token = `session_${Math.random().toString(36).substring(2, 15)}`;
        this.sessions.set(token, user.id);
        
        // We can attach the token to the returned user object or handle it outside.
        // For simplicity, we'll return it as part of the user record temporarily or store it in localStorage.
        return { success: true, user: { ...user, token } as User & { token: string } };
      }
    }

    return { success: false, error: 'Invalid credentials' };
  }

  async register(credentials: Record<string, any>): Promise<AuthenticationResult> {
    await new Promise(resolve => setTimeout(resolve, 600));
    const { email, password, firstName, lastName } = credentials;

    if (!email || !password || !firstName) {
      return { success: false, error: 'Missing required fields' };
    }

    if (this.passwords.has(email)) {
      return { success: false, error: 'Email already registered' };
    }

    const id = `user-${Math.random().toString(36).substring(2, 10)}`;
    const user: User = {
      id,
      role: 'CITIZEN',
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        firstName,
        lastName,
        email,
      }
    };

    this.users.set(id, user);
    this.passwords.set(email, password);

    const token = `session_${Math.random().toString(36).substring(2, 15)}`;
    this.sessions.set(token, id);

    return { success: true, user: { ...user, token } as User & { token: string } };
  }

  async verifySession(token: string): Promise<AuthenticationResult> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const userId = this.sessions.get(token);
    if (userId) {
      const user = this.users.get(userId);
      if (user) {
        return { success: true, user };
      }
    }
    return { success: false, error: 'Invalid session' };
  }

  async logout(token: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));
    this.sessions.delete(token);
  }
}

export const localAuthProvider = new LocalIdentityProvider();

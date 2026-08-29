import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '../domain/models/User';
import { localAuthProvider } from '../infrastructure/auth/LocalIdentityProvider';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: Record<string, any>) => Promise<void>;
  register: (credentials: Record<string, any>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'carbonlens_session';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function initAuth() {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        const result = await localAuthProvider.verifySession(token);
        if (result.success && result.user) {
          setUser(result.user);
        } else {
          localStorage.removeItem(TOKEN_KEY);
        }
      }
      setIsLoading(false);
    }
    initAuth();
  }, []);

  const login = async (credentials: Record<string, any>) => {
    const result = await localAuthProvider.authenticate(credentials);
    if (!result.success || !result.user) {
      throw new Error(result.error || 'Login failed');
    }
    const token = (result.user as any).token;
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
    setUser(result.user);
  };

  const register = async (credentials: Record<string, any>) => {
    // Note: In localIdentityProvider, we implemented register as well
    const result = await localAuthProvider.register(credentials);
    if (!result.success || !result.user) {
      throw new Error(result.error || 'Registration failed');
    }
    const token = (result.user as any).token;
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
    setUser(result.user);
  };

  const logout = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      await localAuthProvider.logout(token);
      localStorage.removeItem(TOKEN_KEY);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

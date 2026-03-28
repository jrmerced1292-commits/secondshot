'use client';

import { createContext, useCallback, useEffect, useState } from 'react';
import { type User, type CreateUserInput } from '@/types';
import * as mockAuth from '@/lib/mock-auth';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => User | null;
  signup: (input: CreateUserInput) => User;
  logout: () => void;
  refreshUser: () => void;
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: () => null,
  signup: () => null!,
  logout: () => {},
  refreshUser: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(() => {
    const u = mockAuth.getCurrentUser();
    setUser(u);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    (email: string, password: string) => {
      const u = mockAuth.login(email, password);
      setUser(u);
      return u;
    },
    []
  );

  const signup = useCallback(
    (input: CreateUserInput) => {
      const u = mockAuth.signup(input);
      setUser(u);
      return u;
    },
    []
  );

  const logout = useCallback(() => {
    mockAuth.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

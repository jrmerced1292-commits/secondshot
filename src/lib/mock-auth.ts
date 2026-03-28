'use client';

import { type User, type CreateUserInput } from '@/types';
import { getUser, getUserByEmail, createUser } from './mock-db';

const AUTH_KEY = 'secondshot_auth';

export function getCurrentUserId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(AUTH_KEY);
}

export function getCurrentUser(): User | null {
  const id = getCurrentUserId();
  if (!id) return null;
  return getUser(id);
}

export function login(email: string, password: string): User | null {
  const user = getUserByEmail(email);
  if (!user || user.password !== password) return null;
  localStorage.setItem(AUTH_KEY, user.id);
  return user;
}

export function signup(input: CreateUserInput): User {
  const user = createUser(input);
  localStorage.setItem(AUTH_KEY, user.id);
  return user;
}

export function logout(): void {
  localStorage.removeItem(AUTH_KEY);
}

'use client';

import { useState, useCallback, useEffect } from 'react';
import { type User, type PortfolioItem, type UpdateProfileInput, type ShooterFilters } from '@/types';
import * as db from '@/lib/mock-db';

export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    if (!userId) { setLoading(false); return; }
    setProfile(db.getUser(userId));
    setLoading(false);
  }, [userId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { profile, loading, refresh };
}

export function useUpdateProfile() {
  const [loading, setLoading] = useState(false);

  const update = useCallback(async (userId: string, input: UpdateProfileInput) => {
    setLoading(true);
    const user = db.updateUser(userId, input);
    setLoading(false);
    return user;
  }, []);

  return { update, loading };
}

export function usePortfolio(userId: string | undefined) {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    if (!userId) { setLoading(false); return; }
    setItems(db.getPortfolioItems(userId));
    setLoading(false);
  }, [userId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { items, loading, refresh };
}

export function useShooters(filters?: ShooterFilters) {
  const [shooters, setShooters] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setShooters(db.getShooters(filters));
    setLoading(false);
  }, [filters]);

  useEffect(() => { refresh(); }, [refresh]);

  return { shooters, loading, refresh };
}

export function useShooterStats(userId: string | undefined) {
  const [stats, setStats] = useState({ rating: null as number | null, jobCount: 0, earnings: 0 });

  useEffect(() => {
    if (!userId) return;
    setStats({
      rating: db.getAverageRating(userId),
      jobCount: db.getCompletedJobCount(userId),
      earnings: db.getShooterEarnings(userId),
    });
  }, [userId]);

  return stats;
}

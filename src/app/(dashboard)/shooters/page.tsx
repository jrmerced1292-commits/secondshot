'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useShooters } from '@/hooks/use-profile';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { getAverageRating, getCompletedJobCount, getPortfolioItems } from '@/lib/mock-db';
import { SPECIALTIES } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import type { ShooterFilters } from '@/types';

export default function ShootersPage() {
  const [locationFilter, setLocationFilter] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');

  const filters = useMemo<ShooterFilters>(() => ({
    location: locationFilter || undefined,
    specialty: (specialtyFilter as ShooterFilters['specialty']) || undefined,
  }), [locationFilter, specialtyFilter]);

  const { shooters, loading } = useShooters(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Find Shooters</h1>
        <p className="text-sm text-muted-foreground mt-1">Browse photographers and videographers</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Filter by location..."
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="sm:max-w-xs"
        />
        <Select
          value={specialtyFilter}
          onChange={(e) => setSpecialtyFilter(e.target.value)}
          options={[{ value: '', label: 'All specialties' }, ...SPECIALTIES.map((s) => ({ value: s.value, label: s.label }))]}
          className="sm:max-w-xs"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : shooters.length === 0 ? (
        <EmptyState title="No shooters found" description="Try adjusting your filters" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {shooters.map((shooter) => {
            const rating = getAverageRating(shooter.id);
            const jobCount = getCompletedJobCount(shooter.id);
            const portfolio = getPortfolioItems(shooter.id);
            const firstPhoto = portfolio.find((p) => p.type === 'photo');

            return (
              <Link key={shooter.id} href={`/shooters/${shooter.id}`}>
                <Card hover className="overflow-hidden p-0">
                  <div className="aspect-[4/3] bg-muted relative">
                    {firstPhoto ? (
                      <img src={firstPhoto.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="h-12 w-12 text-muted-foreground/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={shooter.avatarUrl} name={shooter.fullName} size="sm" />
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{shooter.fullName}</p>
                        <p className="text-xs text-muted-foreground truncate">{shooter.location || 'Location not set'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-3">
                      {rating !== null ? (
                        <div className="flex items-center gap-1">
                          <StarRating value={Math.round(rating)} readonly size="sm" />
                          <span className="text-xs text-muted-foreground">({rating.toFixed(1)})</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">New shooter</span>
                      )}
                      <span className="text-xs text-muted-foreground">{jobCount} jobs</span>
                    </div>
                    {shooter.specialty && (
                      <div className="mt-2">
                        <Badge variant="outline">{SPECIALTIES.find((s) => s.value === shooter.specialty)?.label}</Badge>
                      </div>
                    )}
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

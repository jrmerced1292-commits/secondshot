'use client';

import { use } from 'react';
import Link from 'next/link';
import { useProfile, usePortfolio, useShooterStats } from '@/hooks/use-profile';
import { useReviewsForUser } from '@/hooks/use-reviews';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { SPECIALTIES } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import { getUser } from '@/lib/mock-db';

export default function ShooterProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { profile: shooter } = useProfile(id);
  const { items: portfolio } = usePortfolio(id);
  const stats = useShooterStats(id);
  const { reviews } = useReviewsForUser(id);

  if (!shooter) {
    return <EmptyState title="Shooter not found" description="This profile doesn't exist" />;
  }

  const specialtyLabel = SPECIALTIES.find((s) => s.value === shooter.specialty)?.label;

  return (
    <div className="space-y-8">
      <Link href="/shooters" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to shooters
      </Link>

      <div className="flex items-start gap-6">
        <Avatar src={shooter.avatarUrl} name={shooter.fullName} size="xl" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{shooter.fullName}</h1>
          <div className="flex items-center gap-3 mt-1">
            {shooter.location && <span className="text-sm text-muted-foreground">{shooter.location}</span>}
            {specialtyLabel && <Badge variant="outline">{specialtyLabel}</Badge>}
          </div>
          <div className="flex items-center gap-4 mt-3">
            {stats.rating !== null ? (
              <div className="flex items-center gap-1.5">
                <StarRating value={Math.round(stats.rating)} readonly size="sm" showValue />
                <span className="text-xs text-muted-foreground">({reviews.length} reviews)</span>
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">No ratings yet</span>
            )}
            <span className="text-sm text-muted-foreground">{stats.jobCount} jobs completed</span>
            <span className="text-sm text-muted-foreground">Member since {formatDate(shooter.createdAt)}</span>
          </div>
        </div>
      </div>

      {shooter.bio && (
        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-1">About</h2>
          <p className="text-sm leading-relaxed">{shooter.bio}</p>
        </div>
      )}

      {shooter.equipment && (
        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-1">Equipment</h2>
          <p className="text-sm">{shooter.equipment}</p>
        </div>
      )}

      {portfolio.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-3">Portfolio</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {portfolio.map((item) => (
              <div key={item.id} className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted">
                {item.type === 'photo' ? (
                  <img src={item.url} alt={item.caption || ''} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-foreground/5">
                    <svg className="h-10 w-10 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                )}
                {item.caption && (
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                    <p className="text-xs text-white truncate">{item.caption}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {reviews.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-3">Reviews ({reviews.length})</h2>
          <div className="space-y-3">
            {reviews.map((r) => {
              const reviewer = getUser(r.reviewerId);
              return (
                <Card key={r.id} className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    {reviewer && <Avatar src={reviewer.avatarUrl} name={reviewer.fullName} size="sm" />}
                    <div>
                      <p className="text-sm font-medium">{reviewer?.fullName}</p>
                      <StarRating value={r.rating} readonly size="sm" />
                    </div>
                    <span className="text-xs text-muted-foreground ml-auto">{formatDate(r.createdAt)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{r.comment}</p>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

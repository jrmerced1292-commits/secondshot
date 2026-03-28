'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { usePortfolio, useShooterStats } from '@/hooks/use-profile';
import { useReviewsForUser } from '@/hooks/use-reviews';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { Card } from '@/components/ui/card';
import { AccountType } from '@/types';
import { formatDate, formatCurrency } from '@/lib/utils';
import { SPECIALTIES } from '@/lib/constants';

export default function ProfilePage() {
  const { user } = useAuth();
  const { items: portfolio } = usePortfolio(user?.id);
  const stats = useShooterStats(user?.id);
  const { reviews } = useReviewsForUser(user?.id);

  if (!user) return null;

  const isShooter = user.accountType === AccountType.SHOOTER;
  const specialtyLabel = SPECIALTIES.find((s) => s.value === user.specialty)?.label;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Avatar src={user.avatarUrl} name={user.fullName} size="xl" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{user.fullName}</h1>
            <p className="text-muted-foreground">{user.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge>{user.accountType}</Badge>
              {user.location && <span className="text-sm text-muted-foreground">{user.location}</span>}
            </div>
          </div>
        </div>
        <Link href="/profile/edit">
          <Button variant="outline">Edit Profile</Button>
        </Link>
      </div>

      {user.bio && (
        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-1">About</h2>
          <p className="text-sm">{user.bio}</p>
        </div>
      )}

      {isShooter && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="text-center p-4">
              <p className="text-2xl font-bold">{stats.rating ? stats.rating.toFixed(1) : '—'}</p>
              <p className="text-xs text-muted-foreground">Rating</p>
              {stats.rating && <StarRating value={Math.round(stats.rating)} readonly size="sm" />}
            </Card>
            <Card className="text-center p-4">
              <p className="text-2xl font-bold">{stats.jobCount}</p>
              <p className="text-xs text-muted-foreground">Jobs Completed</p>
            </Card>
            <Card className="text-center p-4">
              <p className="text-2xl font-bold">{formatCurrency(stats.earnings)}</p>
              <p className="text-xs text-muted-foreground">Total Earnings</p>
            </Card>
            <Card className="text-center p-4">
              <p className="text-2xl font-bold">{formatDate(user.createdAt)}</p>
              <p className="text-xs text-muted-foreground">Member Since</p>
            </Card>
          </div>

          {specialtyLabel && (
            <div>
              <h2 className="text-sm font-medium text-muted-foreground mb-1">Specialty</h2>
              <p className="text-sm">{specialtyLabel}</p>
            </div>
          )}

          {user.equipment && (
            <div>
              <h2 className="text-sm font-medium text-muted-foreground mb-1">Equipment</h2>
              <p className="text-sm">{user.equipment}</p>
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
                        <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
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
              <h2 className="text-sm font-medium text-muted-foreground mb-3">Reviews</h2>
              <div className="space-y-3">
                {reviews.map((r) => (
                  <Card key={r.id} className="p-4">
                    <StarRating value={r.rating} readonly size="sm" />
                    <p className="text-sm mt-1">{r.comment}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(r.createdAt)}</p>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

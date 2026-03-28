'use client';

import { use } from 'react';
import Link from 'next/link';
import { useJob } from '@/hooks/use-jobs';
import { useApplicationsForJob, useSelectShooter } from '@/hooks/use-applications';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge, ApplicationStatusBadge } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { EmptyState } from '@/components/ui/empty-state';
import { getUser, getAverageRating, getCompletedJobCount, getPortfolioItems } from '@/lib/mock-db';
import { formatDate } from '@/lib/utils';
import { JobStatus } from '@/types';

export default function ApplicationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { job, refresh: refreshJob } = useJob(id);
  const { applications, refresh: refreshApps } = useApplicationsForJob(id);
  const { select, loading: selecting } = useSelectShooter();
  const { user } = useAuth();
  const toast = useToast();

  if (!job) return <EmptyState title="Job not found" />;
  if (user?.id !== job.employerId) return <EmptyState title="Not authorized" description="You can only view applications for your own jobs" />;

  const handleSelect = async (shooterId: string) => {
    const result = await select(job.id, shooterId);
    if (result) {
      toast.success('Shooter selected! Confirmation emails sent.');
      refreshJob();
      refreshApps();
    }
  };

  return (
    <div className="space-y-6">
      <Link href={`/jobs/${id}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to job
      </Link>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Applications</h1>
        <p className="text-sm text-muted-foreground mt-1">{job.title} — {applications.length} applicant(s)</p>
      </div>

      {applications.length === 0 ? (
        <EmptyState title="No applications yet" description="Check back later — shooters are reviewing your listing" />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const shooter = getUser(app.shooterId);
            if (!shooter) return null;
            const rating = getAverageRating(shooter.id);
            const jobCount = getCompletedJobCount(shooter.id);
            const portfolio = getPortfolioItems(shooter.id);
            const photoSample = portfolio.filter((p) => p.type === 'photo').slice(0, 3);

            return (
              <Card key={app.id} className="space-y-4">
                <div className="flex items-start justify-between">
                  <Link href={`/shooters/${shooter.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                    <Avatar src={shooter.avatarUrl} name={shooter.fullName} size="lg" />
                    <div>
                      <p className="font-semibold">{shooter.fullName}</p>
                      <p className="text-sm text-muted-foreground">{shooter.location}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {rating !== null ? (
                          <StarRating value={Math.round(rating)} readonly size="sm" showValue />
                        ) : (
                          <span className="text-xs text-muted-foreground">New shooter</span>
                        )}
                        <span className="text-xs text-muted-foreground">{jobCount} jobs</span>
                      </div>
                    </div>
                  </Link>
                  <ApplicationStatusBadge status={app.status} />
                </div>

                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-sm">{app.note}</p>
                </div>

                {photoSample.length > 0 && (
                  <div className="flex gap-2">
                    {photoSample.map((p) => (
                      <div key={p.id} className="h-20 w-20 rounded-lg overflow-hidden bg-muted shrink-0">
                        <img src={p.url} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                    {portfolio.length > 3 && (
                      <Link href={`/shooters/${shooter.id}`} className="h-20 w-20 rounded-lg bg-muted flex items-center justify-center text-xs text-muted-foreground shrink-0">
                        +{portfolio.length - 3} more
                      </Link>
                    )}
                  </div>
                )}

                {app.status === 'pending' && job.status === JobStatus.OPEN && (
                  <div className="flex justify-end">
                    <Button onClick={() => handleSelect(shooter.id)} loading={selecting}>
                      Select {shooter.fullName.split(' ')[0]}
                    </Button>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">Applied {formatDate(app.createdAt)}</p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

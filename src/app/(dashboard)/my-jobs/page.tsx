'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useEmployerJobs, useShooterJobs } from '@/hooks/use-jobs';
import { Card } from '@/components/ui/card';
import { JobStatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { AccountType } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { getUser, getApplicationsForJob, getApplicationByShooterAndJob } from '@/lib/mock-db';

export default function MyJobsPage() {
  const { user } = useAuth();
  const isEmployer = user?.accountType === AccountType.EMPLOYER;
  const { jobs: employerJobs } = useEmployerJobs(isEmployer ? user?.id : undefined);
  const { jobs: shooterJobs } = useShooterJobs(!isEmployer ? user?.id : undefined);
  const jobs = isEmployer ? employerJobs : shooterJobs;

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{isEmployer ? 'My Postings' : 'My Applications'}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isEmployer ? 'Manage your job listings' : 'Track your job applications'}
          </p>
        </div>
        {isEmployer && (
          <Link href="/jobs/new">
            <Button>Post a Job</Button>
          </Link>
        )}
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          title={isEmployer ? 'No jobs posted yet' : 'No applications yet'}
          description={isEmployer ? 'Post your first job to start finding talent' : 'Browse open jobs and apply'}
          action={
            isEmployer
              ? { label: 'Post a Job', onClick: () => window.location.href = '/jobs/new' }
              : { label: 'Browse Jobs', onClick: () => window.location.href = '/jobs' }
          }
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const applicationCount = getApplicationsForJob(job.id).length;
            const selectedShooter = job.selectedShooterId ? getUser(job.selectedShooterId) : null;
            const myApplication = !isEmployer && user ? getApplicationByShooterAndJob(user.id, job.id) : null;

            return (
              <Link key={job.id} href={`/my-jobs/${job.id}`}>
                <Card hover className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm truncate">{job.title}</h3>
                      <JobStatusBadge status={job.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>{job.location}</span>
                      <span>{formatDate(job.date)}</span>
                      {isEmployer && <span>{applicationCount} applicant(s)</span>}
                      {selectedShooter && <span>Assigned to {selectedShooter.fullName}</span>}
                      {myApplication && (
                        <span className="capitalize">Application: {myApplication.status}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold">{formatCurrency(job.budget)}</p>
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

'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useJobs } from '@/hooks/use-jobs';
import { useAuth } from '@/hooks/use-auth';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Badge, JobStatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { JOB_CATEGORIES } from '@/lib/constants';
import { formatCurrency, formatDate } from '@/lib/utils';
import { getUser } from '@/lib/mock-db';
import { JobStatus, AccountType, type JobFilters } from '@/types';

export default function JobsPage() {
  const { user } = useAuth();
  const [locationFilter, setLocationFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const filters = useMemo<JobFilters>(() => ({
    status: JobStatus.OPEN,
    location: locationFilter || undefined,
    category: (categoryFilter as JobFilters['category']) || undefined,
  }), [locationFilter, categoryFilter]);

  const { jobs, loading } = useJobs(filters);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Open Jobs</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {user?.accountType === AccountType.SHOOTER
              ? 'Find your next gig'
              : 'Browse all open positions'}
          </p>
        </div>
        {user?.accountType === AccountType.EMPLOYER && (
          <Link href="/jobs/new">
            <Button>Post a Job</Button>
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Filter by location..."
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="sm:max-w-xs"
        />
        <Select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={[{ value: '', label: 'All categories' }, ...JOB_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))]}
          className="sm:max-w-xs"
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No jobs found"
          description="Try adjusting your filters or check back later"
          icon={
            <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          }
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const employer = getUser(job.employerId);
            const category = JOB_CATEGORIES.find((c) => c.value === job.category);
            return (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <Card hover className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm truncate">{job.title}</h3>
                      <JobStatusBadge status={job.status} />
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                      <span>{job.location}</span>
                      <span>{formatDate(job.date)}</span>
                      <span>{job.durationHours}h</span>
                      {category && <Badge variant="outline">{category.label}</Badge>}
                      {employer && <span>Posted by {employer.fullName}</span>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold">{formatCurrency(job.budget)}</p>
                    <p className="text-xs text-muted-foreground">budget</p>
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

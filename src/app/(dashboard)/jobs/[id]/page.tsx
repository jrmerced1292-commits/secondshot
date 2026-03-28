'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useJob } from '@/hooks/use-jobs';
import { useAuth } from '@/hooks/use-auth';
import { useApply, useHasApplied } from '@/hooks/use-applications';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { Badge, JobStatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Modal } from '@/components/ui/modal';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { JOB_CATEGORIES } from '@/lib/constants';
import { formatCurrency, formatDate } from '@/lib/utils';
import { getUser, getApplicationsForJob } from '@/lib/mock-db';
import { AccountType, JobStatus } from '@/types';

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { job, refresh } = useJob(id);
  const { user } = useAuth();
  const toast = useToast();
  const { apply, loading: applying } = useApply();
  const hasApplied = useHasApplied(user?.id, id);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [note, setNote] = useState('');

  if (!job) return <EmptyState title="Job not found" />;

  const employer = getUser(job.employerId);
  const category = JOB_CATEGORIES.find((c) => c.value === job.category);
  const isEmployer = user?.accountType === AccountType.EMPLOYER;
  const isOwner = user?.id === job.employerId;
  const isShooter = user?.accountType === AccountType.SHOOTER;
  const applicationCount = getApplicationsForJob(job.id).length;

  const handleApply = async () => {
    if (!user) return;
    const result = await apply(job.id, user.id, note);
    if (result) {
      toast.success('Application submitted!');
      setShowApplyModal(false);
      setNote('');
      refresh();
    } else {
      toast.error('You have already applied to this job.');
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/jobs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to jobs
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight">{job.title}</h1>
            <JobStatusBadge status={job.status} />
          </div>
          {employer && (
            <div className="flex items-center gap-2 mt-2">
              <Avatar src={employer.avatarUrl} name={employer.fullName} size="sm" />
              <span className="text-sm text-muted-foreground">Posted by {employer.fullName}</span>
            </div>
          )}
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold">{formatCurrency(job.budget)}</p>
          <p className="text-sm text-muted-foreground">budget</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Date</p>
          <p className="text-sm font-medium mt-0.5">{formatDate(job.date)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Duration</p>
          <p className="text-sm font-medium mt-0.5">{job.durationHours} hours</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Location</p>
          <p className="text-sm font-medium mt-0.5">{job.location}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Category</p>
          <p className="text-sm font-medium mt-0.5">{category?.label || job.category}</p>
        </Card>
      </div>

      <Card>
        <h2 className="font-semibold mb-2">Description</h2>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{job.description}</p>
      </Card>

      {job.gearRequirements && (
        <Card>
          <h2 className="font-semibold mb-2">Gear Requirements</h2>
          <p className="text-sm text-muted-foreground">{job.gearRequirements}</p>
        </Card>
      )}

      <div className="flex items-center gap-3">
        {isShooter && job.status === JobStatus.OPEN && (
          hasApplied ? (
            <Badge variant="success">Applied</Badge>
          ) : (
            <Button onClick={() => setShowApplyModal(true)} size="lg">
              Apply for this job
            </Button>
          )
        )}
        {isOwner && (
          <>
            <Link href={`/jobs/${job.id}/applications`}>
              <Button variant="outline">
                View Applications ({applicationCount})
              </Button>
            </Link>
          </>
        )}
      </div>

      <Modal open={showApplyModal} onClose={() => setShowApplyModal(false)} title="Apply for this job">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Write a short note to {employer?.fullName} about why you&apos;re a great fit for this job.
          </p>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="I'd be a great fit because..."
            rows={4}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setShowApplyModal(false)}>Cancel</Button>
            <Button onClick={handleApply} loading={applying} disabled={!note.trim()}>
              Submit Application
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

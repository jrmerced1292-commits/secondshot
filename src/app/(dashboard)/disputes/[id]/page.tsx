'use client';

import { use } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useResolveDispute } from '@/hooks/use-disputes';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { Badge, DisputeStatusBadge, JobStatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate, formatCurrency } from '@/lib/utils';
import { getDispute, getJob, getUser, getPaymentsForJob } from '@/lib/mock-db';
import { AccountType, DisputeStatus } from '@/types';
import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';

export default function DisputeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const { resolve, loading } = useResolveDispute();
  const toast = useToast();
  const [notes, setNotes] = useState('');

  const dispute = getDispute(id);
  if (!dispute) return <EmptyState title="Dispute not found" />;

  const job = getJob(dispute.jobId);
  const initiator = getUser(dispute.initiatedBy);
  const shooter = job?.selectedShooterId ? getUser(job.selectedShooterId) : null;
  const employer = job ? getUser(job.employerId) : null;
  const escrow = job ? getPaymentsForJob(job.id).find((p) => p.type === 'escrow') : null;
  const isAdmin = user?.accountType === AccountType.ADMIN;

  const handleResolve = async (resolution: 'employer' | 'shooter') => {
    const result = await resolve(id, resolution, notes);
    if (result) {
      toast.success(`Dispute resolved in favor of ${resolution}.`);
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </Link>

      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Dispute</h1>
        <DisputeStatusBadge status={dispute.status} />
      </div>

      {job && (
        <Card>
          <h2 className="font-semibold mb-2">Job</h2>
          <p className="text-sm font-medium">{job.title}</p>
          <p className="text-sm text-muted-foreground">{job.location} — {formatDate(job.date)}</p>
          {escrow && (
            <p className="text-sm font-medium mt-2">Escrow: {formatCurrency(escrow.amount)}</p>
          )}
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {employer && (
          <Card>
            <h2 className="text-sm font-medium text-muted-foreground mb-2">Employer</h2>
            <div className="flex items-center gap-2">
              <Avatar src={employer.avatarUrl} name={employer.fullName} size="sm" />
              <span className="text-sm font-medium">{employer.fullName}</span>
            </div>
          </Card>
        )}
        {shooter && (
          <Card>
            <h2 className="text-sm font-medium text-muted-foreground mb-2">Shooter</h2>
            <div className="flex items-center gap-2">
              <Avatar src={shooter.avatarUrl} name={shooter.fullName} size="sm" />
              <span className="text-sm font-medium">{shooter.fullName}</span>
              {shooter.strikeCount > 0 && (
                <Badge variant="destructive">{shooter.strikeCount} strike(s)</Badge>
              )}
            </div>
          </Card>
        )}
      </div>

      <Card>
        <h2 className="font-semibold mb-2">Reason</h2>
        <p className="text-sm">{dispute.reason}</p>
        {dispute.isNoShow && <Badge variant="destructive" className="mt-2">No-Show</Badge>}
        <p className="text-xs text-muted-foreground mt-2">Filed by {initiator?.fullName} on {formatDate(dispute.createdAt)}</p>
      </Card>

      {dispute.resolvedAt && (
        <Card className="border-success/20 bg-success/5">
          <h2 className="font-semibold mb-2">Resolution</h2>
          <p className="text-sm">{dispute.resolutionNotes}</p>
          <p className="text-xs text-muted-foreground mt-2">Resolved on {formatDate(dispute.resolvedAt)}</p>
        </Card>
      )}

      {isAdmin && dispute.status === DisputeStatus.OPEN && (
        <Card>
          <h2 className="font-semibold mb-3">Admin Resolution</h2>
          <Textarea
            label="Resolution Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Explain the resolution..."
            rows={3}
          />
          <div className="flex gap-3 mt-4">
            <Button onClick={() => handleResolve('employer')} loading={loading} disabled={!notes.trim()}>
              Resolve for Employer (Refund)
            </Button>
            <Button variant="outline" onClick={() => handleResolve('shooter')} loading={loading} disabled={!notes.trim()}>
              Resolve for Shooter (Release)
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

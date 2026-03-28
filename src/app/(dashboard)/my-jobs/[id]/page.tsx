'use client';

import { use, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useJob } from '@/hooks/use-jobs';
import { useAuth } from '@/hooks/use-auth';
import { useDisputeForJob, useCreateDispute } from '@/hooks/use-disputes';
import { useReviewForJob, useCreateReview } from '@/hooks/use-reviews';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { Badge, JobStatusBadge, PaymentStatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { StarRating } from '@/components/ui/star-rating';
import { Modal } from '@/components/ui/modal';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { formatCurrency, formatDate, timeRemaining } from '@/lib/utils';
import { getUser, getPaymentsForJob, completeJob, checkAndAutoRelease } from '@/lib/mock-db';
import { AccountType, JobStatus } from '@/types';

export default function MyJobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { job, refresh: refreshJob } = useJob(id);
  const { user } = useAuth();
  const { dispute, refresh: refreshDispute } = useDisputeForJob(id);
  const existingReview = useReviewForJob(id);
  const { create: createDispute, loading: disputeLoading } = useCreateDispute();
  const { create: createReview, loading: reviewLoading } = useCreateReview();
  const toast = useToast();

  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [isNoShow, setIsNoShow] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [, setTick] = useState(0);
  const autoReleaseRan = useRef(false);

  // Timer tick for dispute window countdown
  useEffect(() => {
    if (job?.disputeWindowEndsAt) {
      const interval = setInterval(() => setTick((t) => t + 1), 60000);
      return () => clearInterval(interval);
    }
  }, [job?.disputeWindowEndsAt]);

  // Auto-release check (runs once)
  useEffect(() => {
    if (autoReleaseRan.current) return;
    if (job && job.status === JobStatus.COMPLETED && job.disputeWindowEndsAt) {
      const released = checkAndAutoRelease(job.id);
      if (released) {
        autoReleaseRan.current = true;
        refreshJob();
        toast.success('Escrow funds have been automatically released.');
      }
    }
  }, [job, refreshJob, toast]);

  if (!job) return <EmptyState title="Job not found" />;

  const isEmployer = user?.id === job.employerId;
  const selectedShooter = job.selectedShooterId ? getUser(job.selectedShooterId) : null;
  const employer = getUser(job.employerId);
  const payments = getPaymentsForJob(job.id);
  const escrow = payments.find((p) => p.type === 'escrow');
  const disputeWindowOpen = job.disputeWindowEndsAt && new Date(job.disputeWindowEndsAt).getTime() > Date.now();

  const handleCompleteJob = () => {
    completeJob(job.id);
    refreshJob();
    toast.success('Job marked as complete. 24-hour dispute window started.');
  };

  const handleFileDispute = async () => {
    if (!user) return;
    await createDispute(job.id, user.id, disputeReason, isNoShow);
    refreshDispute();
    refreshJob();
    setShowDisputeModal(false);
    toast.success('Dispute filed. Funds are held pending review.');
  };

  const handleSubmitReview = async () => {
    if (!user || !job.selectedShooterId) return;
    await createReview(job.id, user.id, job.selectedShooterId, reviewRating, reviewComment);
    setShowReviewModal(false);
    refreshJob();
    toast.success('Review submitted!');
  };

  return (
    <div className="space-y-6">
      <Link href="/my-jobs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to my jobs
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight">{job.title}</h1>
            <JobStatusBadge status={job.status} />
          </div>
          <p className="text-sm text-muted-foreground">{job.location} — {formatDate(job.date)}</p>
        </div>
        <p className="text-2xl font-bold">{formatCurrency(job.budget)}</p>
      </div>

      {/* Assigned shooter */}
      {selectedShooter && (
        <Card>
          <h2 className="font-semibold mb-3">Assigned Shooter</h2>
          <Link href={`/shooters/${selectedShooter.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <Avatar src={selectedShooter.avatarUrl} name={selectedShooter.fullName} size="lg" />
            <div>
              <p className="font-medium">{selectedShooter.fullName}</p>
              <p className="text-sm text-muted-foreground">{selectedShooter.location}</p>
            </div>
          </Link>
        </Card>
      )}

      {/* Payment status */}
      {escrow && (
        <Card>
          <h2 className="font-semibold mb-3">Payment</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Escrow</p>
              <p className="text-lg font-bold">{formatCurrency(escrow.amount)}</p>
            </div>
            <PaymentStatusBadge status={escrow.status} />
          </div>
        </Card>
      )}

      {/* Dispute window timer */}
      {job.status === JobStatus.COMPLETED && job.disputeWindowEndsAt && !dispute && (
        <Card className={disputeWindowOpen ? 'border-warning/20 bg-warning/5' : 'border-success/20 bg-success/5'}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Dispute Window</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {disputeWindowOpen
                  ? timeRemaining(job.disputeWindowEndsAt)
                  : 'Expired — funds released'}
              </p>
            </div>
            {disputeWindowOpen && isEmployer && (
              <Button variant="destructive" onClick={() => setShowDisputeModal(true)}>
                File Dispute
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Dispute info */}
      {dispute && (
        <Card className="border-destructive/20">
          <h2 className="font-semibold text-destructive mb-2">Dispute Active</h2>
          <p className="text-sm">{dispute.reason}</p>
          {dispute.isNoShow && <Badge variant="destructive" className="mt-2">No-Show Reported</Badge>}
          <p className="text-xs text-muted-foreground mt-2">
            Filed {formatDate(dispute.createdAt)} — Status: {dispute.status}
          </p>
          {dispute.resolvedAt && (
            <p className="text-sm mt-2">{dispute.resolutionNotes}</p>
          )}
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        {isEmployer && job.status === JobStatus.OPEN && (
          <Link href={`/jobs/${job.id}/applications`}>
            <Button variant="outline">View Applications</Button>
          </Link>
        )}
        {isEmployer && job.status === JobStatus.FILLED && (
          <Button onClick={handleCompleteJob}>Mark as Complete</Button>
        )}
        {isEmployer && job.status === JobStatus.COMPLETED && !existingReview && selectedShooter && (
          <Button variant="outline" onClick={() => setShowReviewModal(true)}>Leave Review</Button>
        )}
        {existingReview && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Your review:</span>
            <StarRating value={existingReview.rating} readonly size="sm" />
          </div>
        )}
      </div>

      {/* Dispute Modal */}
      <Modal open={showDisputeModal} onClose={() => setShowDisputeModal(false)} title="File a Dispute">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Filing a dispute will hold escrow funds pending admin review. Only file if there is a genuine issue.
          </p>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={isNoShow} onChange={(e) => setIsNoShow(e.target.checked)} className="rounded" />
            Shooter was a no-show
          </label>
          <Textarea
            label="Reason"
            value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            placeholder="Describe the issue..."
            rows={4}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setShowDisputeModal(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleFileDispute} loading={disputeLoading} disabled={!disputeReason.trim()}>
              File Dispute
            </Button>
          </div>
        </div>
      </Modal>

      {/* Review Modal */}
      <Modal open={showReviewModal} onClose={() => setShowReviewModal(false)} title="Leave a Review">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Rate your experience with {selectedShooter?.fullName}
          </p>
          <div>
            <p className="text-sm font-medium mb-2">Rating</p>
            <StarRating value={reviewRating} onChange={setReviewRating} size="lg" />
          </div>
          <Textarea
            label="Comment"
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="How was the experience?"
            rows={3}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setShowReviewModal(false)}>Cancel</Button>
            <Button onClick={handleSubmitReview} loading={reviewLoading} disabled={reviewRating === 0 || !reviewComment.trim()}>
              Submit Review
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

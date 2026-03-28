'use client';

import { useState, useCallback, useEffect } from 'react';
import { type Dispute } from '@/types';
import * as db from '@/lib/mock-db';
import { sendEmail } from '@/lib/mock-email';

export function useDisputeForJob(jobId: string) {
  const [dispute, setDispute] = useState<Dispute | null>(null);

  const refresh = useCallback(() => {
    setDispute(db.getDisputeForJob(jobId));
  }, [jobId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { dispute, refresh };
}

export function useCreateDispute() {
  const [loading, setLoading] = useState(false);

  const create = useCallback(async (jobId: string, initiatedBy: string, reason: string, isNoShow: boolean) => {
    setLoading(true);
    const dispute = db.createDispute(jobId, initiatedBy, reason, isNoShow);

    const job = db.getJob(jobId);
    if (job?.selectedShooterId) {
      const shooter = db.getUser(job.selectedShooterId);
      if (shooter) sendEmail(shooter.email, 'dispute_opened', { jobTitle: job.title, reason });
    }

    setLoading(false);
    return dispute;
  }, []);

  return { create, loading };
}

export function useResolveDispute() {
  const [loading, setLoading] = useState(false);

  const resolve = useCallback(async (disputeId: string, resolution: 'employer' | 'shooter', notes: string) => {
    setLoading(true);
    const dispute = db.resolveDispute(disputeId, resolution, notes);
    setLoading(false);
    return dispute;
  }, []);

  return { resolve, loading };
}

export function useAllDisputes() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setDisputes(db.getAllDisputes());
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { disputes, loading, refresh };
}

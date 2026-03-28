'use client';

import { useState, useCallback, useEffect } from 'react';
import { type Application } from '@/types';
import * as db from '@/lib/mock-db';
import { sendEmail } from '@/lib/mock-email';

export function useApplicationsForJob(jobId: string) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setApplications(db.getApplicationsForJob(jobId));
    setLoading(false);
  }, [jobId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { applications, loading, refresh };
}

export function useApply() {
  const [loading, setLoading] = useState(false);

  const apply = useCallback(async (jobId: string, shooterId: string, note: string) => {
    setLoading(true);
    const existing = db.getApplicationByShooterAndJob(shooterId, jobId);
    if (existing) { setLoading(false); return null; }
    const app = db.createApplication(jobId, shooterId, note);

    const job = db.getJob(jobId);
    const employer = job ? db.getUser(job.employerId) : null;
    if (employer) {
      sendEmail(employer.email, 'application_received', { jobTitle: job?.title, shooterId });
    }

    setLoading(false);
    return app;
  }, []);

  return { apply, loading };
}

export function useSelectShooter() {
  const [loading, setLoading] = useState(false);

  const select = useCallback(async (jobId: string, shooterId: string) => {
    setLoading(true);
    const result = db.selectShooter(jobId, shooterId);
    if (result) {
      const shooter = db.getUser(shooterId);
      const job = db.getJob(jobId);
      if (shooter && job) {
        sendEmail(shooter.email, 'shooter_selected', { jobTitle: job.title, date: job.date, location: job.location });
      }
    }
    setLoading(false);
    return result;
  }, []);

  return { select, loading };
}

export function useHasApplied(shooterId: string | undefined, jobId: string) {
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    if (!shooterId) return;
    setHasApplied(!!db.getApplicationByShooterAndJob(shooterId, jobId));
  }, [shooterId, jobId]);

  return hasApplied;
}

'use client';

import { useState, useCallback, useEffect } from 'react';
import { type Job, type CreateJobInput, type JobFilters, JobStatus } from '@/types';
import * as db from '@/lib/mock-db';

export function useJobs(filters?: JobFilters) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setLoading(true);
    const defaultFilters = { ...filters, status: filters?.status ?? JobStatus.OPEN };
    setJobs(db.getJobs(defaultFilters));
    setLoading(false);
  }, [filters]);

  useEffect(() => { refresh(); }, [refresh]);

  return { jobs, loading, refresh };
}

export function useJob(id: string) {
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setJob(db.getJob(id));
    setLoading(false);
  }, [id]);

  useEffect(() => { refresh(); }, [refresh]);

  return { job, loading, refresh };
}

export function useEmployerJobs(employerId: string | undefined) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    if (!employerId) { setLoading(false); return; }
    setJobs(db.getJobsByEmployer(employerId));
    setLoading(false);
  }, [employerId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { jobs, loading, refresh };
}

export function useShooterJobs(shooterId: string | undefined) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    if (!shooterId) { setLoading(false); return; }
    setJobs(db.getJobsByShooter(shooterId));
    setLoading(false);
  }, [shooterId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { jobs, loading, refresh };
}

export function useCreateJob() {
  const [loading, setLoading] = useState(false);

  const create = useCallback(async (employerId: string, input: CreateJobInput) => {
    setLoading(true);
    const job = db.createJob(employerId, input);
    setLoading(false);
    return job;
  }, []);

  return { create, loading };
}

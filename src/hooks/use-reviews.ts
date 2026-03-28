'use client';

import { useState, useCallback, useEffect } from 'react';
import { type Review } from '@/types';
import * as db from '@/lib/mock-db';

export function useReviewsForUser(userId: string | undefined) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    if (!userId) { setLoading(false); return; }
    setReviews(db.getReviewsForUser(userId));
    setLoading(false);
  }, [userId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { reviews, loading, refresh };
}

export function useReviewForJob(jobId: string) {
  const [review, setReview] = useState<Review | null>(null);

  useEffect(() => {
    setReview(db.getReviewForJob(jobId));
  }, [jobId]);

  return review;
}

export function useCreateReview() {
  const [loading, setLoading] = useState(false);

  const create = useCallback(async (jobId: string, reviewerId: string, revieweeId: string, rating: number, comment: string) => {
    setLoading(true);
    const review = db.createReview(jobId, reviewerId, revieweeId, rating, comment);
    setLoading(false);
    return review;
  }, []);

  return { create, loading };
}

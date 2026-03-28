'use client';

import { useState, useCallback } from 'react';
import * as db from '@/lib/mock-db';
import * as stripe from '@/lib/mock-stripe';
import { POSTING_FEE_CENTS } from '@/lib/constants';

export function usePostingFee() {
  const [loading, setLoading] = useState(false);

  const payPostingFee = useCallback(async (employerId: string, jobId: string) => {
    setLoading(true);
    const intent = await stripe.createPaymentIntent(POSTING_FEE_CENTS);
    await stripe.confirmPayment(intent.id);
    const payment = db.createPayment('posting_fee', employerId, jobId, POSTING_FEE_CENTS);
    db.updateJob(jobId, { postingFeePaymentId: payment.id });
    setLoading(false);
    return payment;
  }, []);

  return { payPostingFee, loading };
}

export function useEscrowDeposit() {
  const [loading, setLoading] = useState(false);

  const depositEscrow = useCallback(async (employerId: string, jobId: string, amount: number) => {
    setLoading(true);
    await stripe.createEscrowHold(amount, employerId, null);
    const payment = db.createPayment('escrow', employerId, jobId, amount);
    db.updateJob(jobId, { escrowPaymentId: payment.id });
    setLoading(false);
    return payment;
  }, []);

  return { depositEscrow, loading };
}

export function useReleaseEscrow() {
  const [loading, setLoading] = useState(false);

  const release = useCallback(async (jobId: string) => {
    setLoading(true);
    await stripe.releaseEscrowFunds(`hold_${jobId}`);
    const payment = db.releaseEscrow(jobId);
    setLoading(false);
    return payment;
  }, []);

  return { release, loading };
}

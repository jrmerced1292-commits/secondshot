'use client';

import { generateId } from './utils';

export interface MockPaymentIntent {
  id: string;
  amount: number;
  status: 'succeeded' | 'pending' | 'failed';
  clientSecret: string;
}

function delay(ms: number = 1500): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function createPaymentIntent(amount: number): Promise<MockPaymentIntent> {
  await delay(1000);
  return {
    id: `pi_mock_${generateId().slice(0, 12)}`,
    amount,
    status: 'succeeded',
    clientSecret: `pi_mock_secret_${generateId().slice(0, 8)}`,
  };
}

export async function confirmPayment(intentId: string): Promise<{ success: boolean }> {
  await delay(1500);
  return { success: true };
}

export async function createEscrowHold(amount: number, payerId: string, payeeId: string | null): Promise<{ holdId: string; success: boolean }> {
  await delay(1500);
  return {
    holdId: `hold_mock_${generateId().slice(0, 12)}`,
    success: true,
  };
}

export async function releaseEscrowFunds(holdId: string): Promise<{ success: boolean; transferId: string }> {
  await delay(1500);
  return {
    success: true,
    transferId: `tr_mock_${generateId().slice(0, 12)}`,
  };
}

export async function refundPayment(intentId: string): Promise<{ success: boolean; refundId: string }> {
  await delay(1000);
  return {
    success: true,
    refundId: `re_mock_${generateId().slice(0, 12)}`,
  };
}

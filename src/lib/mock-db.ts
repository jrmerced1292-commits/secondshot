'use client';

import {
  type User,
  type Job,
  type Application,
  type PortfolioItem,
  type Payment,
  type Review,
  type Dispute,
  type Strike,
  type CreateUserInput,
  type UpdateProfileInput,
  type CreateJobInput,
  type JobFilters,
  type ShooterFilters,
  JobStatus,
  ApplicationStatus,
  PaymentStatus,
  DisputeStatus,
  StrikeReason,
  AccountType,
} from '@/types';
import { generateId } from './utils';
import {
  seedUsers,
  seedJobs,
  seedApplications,
  seedPortfolioItems,
  seedPayments,
  seedReviews,
  seedDisputes,
  seedStrikes,
} from '@/data/seed';
import { PLATFORM_FEE_PERCENT, MAX_STRIKES, DISPUTE_WINDOW_HOURS } from './constants';

const STORAGE_KEY = 'secondshot_db';

interface DB {
  users: User[];
  jobs: Job[];
  applications: Application[];
  portfolioItems: PortfolioItem[];
  payments: Payment[];
  reviews: Review[];
  disputes: Dispute[];
  strikes: Strike[];
}

function loadDb(): DB {
  if (typeof window === 'undefined') return getSeedDb();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return getSeedDb();
}

function getSeedDb(): DB {
  return {
    users: [...seedUsers],
    jobs: [...seedJobs],
    applications: [...seedApplications],
    portfolioItems: [...seedPortfolioItems],
    payments: [...seedPayments],
    reviews: [...seedReviews],
    disputes: [...seedDisputes],
    strikes: [...seedStrikes],
  };
}

let db: DB = loadDb();

function persist() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore
  }
}

export function resetDb() {
  db = getSeedDb();
  persist();
}

// ─── Users ───

export function getUser(id: string): User | null {
  return db.users.find((u) => u.id === id) ?? null;
}

export function getUserByEmail(email: string): User | null {
  return db.users.find((u) => u.email === email) ?? null;
}

export function createUser(input: CreateUserInput): User {
  const user: User = {
    id: generateId(),
    email: input.email,
    password: input.password,
    accountType: input.accountType,
    fullName: input.fullName,
    avatarUrl: null,
    bio: null,
    location: null,
    specialty: null,
    equipment: null,
    stripeCustomerId: input.accountType === AccountType.EMPLOYER ? `cus_mock_${generateId().slice(0, 8)}` : null,
    stripeConnectId: input.accountType === AccountType.SHOOTER ? `acct_mock_${generateId().slice(0, 8)}` : null,
    isSuspended: false,
    strikeCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.users.push(user);
  persist();
  return user;
}

export function updateUser(id: string, input: UpdateProfileInput): User | null {
  const user = db.users.find((u) => u.id === id);
  if (!user) return null;
  Object.assign(user, input, { updatedAt: new Date().toISOString() });
  persist();
  return user;
}

export function getShooters(filters?: ShooterFilters): User[] {
  let shooters = db.users.filter((u) => u.accountType === AccountType.SHOOTER && !u.isSuspended);

  if (filters?.location) {
    const loc = filters.location.toLowerCase();
    shooters = shooters.filter((s) => s.location?.toLowerCase().includes(loc));
  }
  if (filters?.specialty) {
    shooters = shooters.filter((s) => s.specialty === filters.specialty || s.specialty === 'both');
  }
  if (filters?.minRating) {
    const min = filters.minRating;
    shooters = shooters.filter((s) => {
      const avg = getAverageRating(s.id);
      return avg === null || avg >= min;
    });
  }

  // Sort: rated shooters first (by rating desc), then unrated (by tenure)
  return shooters.sort((a, b) => {
    const ratingA = getAverageRating(a.id);
    const ratingB = getAverageRating(b.id);
    if (ratingA !== null && ratingB !== null) return ratingB - ratingA;
    if (ratingA !== null) return -1;
    if (ratingB !== null) return 1;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

// ─── Portfolio Items ───

export function getPortfolioItems(userId: string): PortfolioItem[] {
  return db.portfolioItems.filter((p) => p.userId === userId).sort((a, b) => a.sortOrder - b.sortOrder);
}

export function addPortfolioItem(item: Omit<PortfolioItem, 'id' | 'createdAt'>): PortfolioItem {
  const newItem: PortfolioItem = {
    ...item,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  db.portfolioItems.push(newItem);
  persist();
  return newItem;
}

export function removePortfolioItem(id: string): boolean {
  const idx = db.portfolioItems.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  db.portfolioItems.splice(idx, 1);
  persist();
  return true;
}

// ─── Jobs ───

export function getJobs(filters?: JobFilters): Job[] {
  let jobs = [...db.jobs];

  if (filters?.status) jobs = jobs.filter((j) => j.status === filters.status);
  if (filters?.location) {
    const loc = filters.location.toLowerCase();
    jobs = jobs.filter((j) => j.location.toLowerCase().includes(loc));
  }
  if (filters?.category) jobs = jobs.filter((j) => j.category === filters.category);
  if (filters?.minBudget) jobs = jobs.filter((j) => j.budget >= filters.minBudget!);
  if (filters?.maxBudget) jobs = jobs.filter((j) => j.budget <= filters.maxBudget!);
  if (filters?.dateFrom) jobs = jobs.filter((j) => j.date >= filters.dateFrom!);
  if (filters?.dateTo) jobs = jobs.filter((j) => j.date <= filters.dateTo!);

  return jobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getJob(id: string): Job | null {
  return db.jobs.find((j) => j.id === id) ?? null;
}

export function getJobsByEmployer(employerId: string): Job[] {
  return db.jobs.filter((j) => j.employerId === employerId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getJobsByShooter(shooterId: string): Job[] {
  const appJobIds = db.applications.filter((a) => a.shooterId === shooterId).map((a) => a.jobId);
  return db.jobs.filter((j) => appJobIds.includes(j.id)).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function createJob(employerId: string, input: CreateJobInput): Job {
  const job: Job = {
    id: generateId(),
    employerId,
    title: input.title,
    description: input.description,
    location: input.location,
    date: input.date,
    durationHours: input.durationHours,
    budget: input.budget,
    category: input.category,
    gearRequirements: input.gearRequirements ?? null,
    status: JobStatus.OPEN,
    selectedShooterId: null,
    postingFeePaymentId: null,
    escrowPaymentId: null,
    disputeWindowEndsAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.jobs.push(job);
  persist();
  return job;
}

export function updateJob(id: string, updates: Partial<Job>): Job | null {
  const job = db.jobs.find((j) => j.id === id);
  if (!job) return null;
  Object.assign(job, updates, { updatedAt: new Date().toISOString() });
  persist();
  return job;
}

export function completeJob(id: string): Job | null {
  const job = db.jobs.find((j) => j.id === id);
  if (!job) return null;
  job.status = JobStatus.COMPLETED;
  job.disputeWindowEndsAt = new Date(Date.now() + DISPUTE_WINDOW_HOURS * 3600000).toISOString();
  job.updatedAt = new Date().toISOString();
  persist();
  return job;
}

// ─── Applications ───

export function getApplicationsForJob(jobId: string): Application[] {
  return db.applications.filter((a) => a.jobId === jobId).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function getApplicationByShooterAndJob(shooterId: string, jobId: string): Application | null {
  return db.applications.find((a) => a.shooterId === shooterId && a.jobId === jobId) ?? null;
}

export function createApplication(jobId: string, shooterId: string, note: string): Application {
  const app: Application = {
    id: generateId(),
    jobId,
    shooterId,
    note,
    status: ApplicationStatus.PENDING,
    createdAt: new Date().toISOString(),
  };
  db.applications.push(app);
  persist();
  return app;
}

export function selectShooter(jobId: string, shooterId: string): { job: Job; application: Application } | null {
  const job = db.jobs.find((j) => j.id === jobId);
  if (!job) return null;

  const application = db.applications.find((a) => a.jobId === jobId && a.shooterId === shooterId);
  if (!application) return null;

  // Accept this application
  application.status = ApplicationStatus.ACCEPTED;

  // Reject all other pending applications
  db.applications
    .filter((a) => a.jobId === jobId && a.id !== application.id && a.status === ApplicationStatus.PENDING)
    .forEach((a) => (a.status = ApplicationStatus.REJECTED));

  // Update job
  job.status = JobStatus.FILLED;
  job.selectedShooterId = shooterId;
  job.updatedAt = new Date().toISOString();

  // Set escrow payee
  const escrow = db.payments.find((p) => p.jobId === jobId && p.type === 'escrow');
  if (escrow) escrow.payeeId = shooterId;

  persist();
  return { job, application };
}

// ─── Payments ───

export function createPayment(type: 'posting_fee' | 'escrow', payerId: string, jobId: string, amount: number): Payment {
  const payment: Payment = {
    id: generateId(),
    type,
    payerId,
    payeeId: null,
    jobId,
    amount,
    status: type === 'posting_fee' ? PaymentStatus.RELEASED : PaymentStatus.HELD,
    stripePaymentIntentId: `pi_mock_${generateId().slice(0, 12)}`,
    createdAt: new Date().toISOString(),
    releasedAt: type === 'posting_fee' ? new Date().toISOString() : null,
  };
  db.payments.push(payment);
  persist();
  return payment;
}

export function releaseEscrow(jobId: string): Payment | null {
  const payment = db.payments.find((p) => p.jobId === jobId && p.type === 'escrow');
  if (!payment || payment.status !== PaymentStatus.HELD) return null;

  payment.status = PaymentStatus.RELEASED;
  payment.releasedAt = new Date().toISOString();
  persist();
  return payment;
}

export function refundEscrow(jobId: string): Payment | null {
  const payment = db.payments.find((p) => p.jobId === jobId && p.type === 'escrow');
  if (!payment) return null;

  payment.status = PaymentStatus.REFUNDED;
  payment.releasedAt = new Date().toISOString();
  persist();
  return payment;
}

export function getPaymentsForJob(jobId: string): Payment[] {
  return db.payments.filter((p) => p.jobId === jobId);
}

export function getShooterEarnings(shooterId: string): number {
  return db.payments
    .filter((p) => p.payeeId === shooterId && p.type === 'escrow' && p.status === PaymentStatus.RELEASED)
    .reduce((sum, p) => sum + Math.floor(p.amount * (1 - PLATFORM_FEE_PERCENT / 100)), 0);
}

// ─── Reviews ───

export function getReviewsForUser(userId: string): Review[] {
  return db.reviews.filter((r) => r.revieweeId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getReviewForJob(jobId: string): Review | null {
  return db.reviews.find((r) => r.jobId === jobId) ?? null;
}

export function getAverageRating(userId: string): number | null {
  const reviews = db.reviews.filter((r) => r.revieweeId === userId);
  if (reviews.length === 0) return null;
  return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
}

export function getCompletedJobCount(userId: string): number {
  return db.jobs.filter(
    (j) => j.selectedShooterId === userId && (j.status === JobStatus.COMPLETED || j.status === JobStatus.DISPUTED)
  ).length;
}

export function createReview(jobId: string, reviewerId: string, revieweeId: string, rating: number, comment: string): Review {
  const review: Review = {
    id: generateId(),
    jobId,
    reviewerId,
    revieweeId,
    rating,
    comment,
    createdAt: new Date().toISOString(),
  };
  db.reviews.push(review);
  persist();
  return review;
}

// ─── Disputes ───

export function getDispute(id: string): Dispute | null {
  return db.disputes.find((d) => d.id === id) ?? null;
}

export function getDisputeForJob(jobId: string): Dispute | null {
  return db.disputes.find((d) => d.jobId === jobId) ?? null;
}

export function getAllDisputes(): Dispute[] {
  return [...db.disputes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function createDispute(jobId: string, initiatedBy: string, reason: string, isNoShow: boolean): Dispute {
  const dispute: Dispute = {
    id: generateId(),
    jobId,
    initiatedBy,
    reason,
    isNoShow,
    status: DisputeStatus.OPEN,
    resolutionNotes: null,
    createdAt: new Date().toISOString(),
    resolvedAt: null,
  };
  db.disputes.push(dispute);

  // Update job and payment status
  const job = db.jobs.find((j) => j.id === jobId);
  if (job) {
    job.status = JobStatus.DISPUTED;
    job.updatedAt = new Date().toISOString();
  }
  const escrow = db.payments.find((p) => p.jobId === jobId && p.type === 'escrow');
  if (escrow) escrow.status = PaymentStatus.DISPUTED;

  persist();
  return dispute;
}

export function resolveDispute(
  disputeId: string,
  resolution: 'employer' | 'shooter',
  notes: string
): Dispute | null {
  const dispute = db.disputes.find((d) => d.id === disputeId);
  if (!dispute) return null;

  dispute.status = resolution === 'employer' ? DisputeStatus.RESOLVED_EMPLOYER : DisputeStatus.RESOLVED_SHOOTER;
  dispute.resolutionNotes = notes;
  dispute.resolvedAt = new Date().toISOString();

  const job = db.jobs.find((j) => j.id === dispute.jobId);
  if (job) {
    job.status = JobStatus.COMPLETED;
    job.updatedAt = new Date().toISOString();
  }

  if (resolution === 'employer') {
    // Refund employer
    refundEscrow(dispute.jobId);
    // If no-show, auto-strike the shooter
    if (dispute.isNoShow && job?.selectedShooterId) {
      addStrike(job.selectedShooterId, StrikeReason.NO_SHOW, disputeId, 'admin-1', 'Confirmed no-show');
      // Also add 1-star penalty review
      createReview(dispute.jobId, dispute.initiatedBy, job.selectedShooterId, 1, 'No-show — automatic 1-star penalty.');
    }
  } else {
    // Release to shooter
    releaseEscrow(dispute.jobId);
  }

  persist();
  return dispute;
}

export function checkAndAutoRelease(jobId: string): boolean {
  const job = db.jobs.find((j) => j.id === jobId);
  if (!job || job.status !== JobStatus.COMPLETED || !job.disputeWindowEndsAt) return false;

  const dispute = db.disputes.find((d) => d.jobId === jobId);
  if (dispute) return false;

  if (new Date(job.disputeWindowEndsAt).getTime() <= Date.now()) {
    releaseEscrow(jobId);
    return true;
  }
  return false;
}

// ─── Strikes ───

export function getStrikesForUser(userId: string): Strike[] {
  return db.strikes.filter((s) => s.userId === userId);
}

export function getAllStrikes(): Strike[] {
  return [...db.strikes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function addStrike(userId: string, reason: StrikeReason, disputeId: string | null, issuedBy: string, notes: string): Strike {
  const strike: Strike = {
    id: generateId(),
    userId,
    reason,
    disputeId,
    issuedBy,
    notes,
    createdAt: new Date().toISOString(),
  };
  db.strikes.push(strike);

  const user = db.users.find((u) => u.id === userId);
  if (user) {
    user.strikeCount += 1;
    if (user.strikeCount >= MAX_STRIKES) {
      user.isSuspended = true;
    }
    user.updatedAt = new Date().toISOString();
  }

  persist();
  return strike;
}

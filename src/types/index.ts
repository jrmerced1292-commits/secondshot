export enum AccountType {
  EMPLOYER = 'employer',
  SHOOTER = 'shooter',
  ADMIN = 'admin',
}

export enum JobStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  FILLED = 'filled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  DISPUTED = 'disputed',
  CANCELLED = 'cancelled',
}

export enum ApplicationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn',
}

export enum PaymentStatus {
  PENDING = 'pending',
  HELD = 'held',
  RELEASED = 'released',
  REFUNDED = 'refunded',
  DISPUTED = 'disputed',
}

export enum DisputeStatus {
  OPEN = 'open',
  RESOLVED_EMPLOYER = 'resolved_employer',
  RESOLVED_SHOOTER = 'resolved_shooter',
  EXPIRED = 'expired',
}

export enum StrikeReason {
  NO_SHOW = 'no_show',
  DISPUTE_LOSS = 'dispute_loss',
  INAPPROPRIATE = 'inappropriate',
  FRAUD = 'fraud',
}

export type Specialty = 'photo' | 'video' | 'both';
export type PortfolioItemType = 'photo' | 'video';
export type PaymentType = 'posting_fee' | 'escrow';

export type JobCategory =
  | 'wedding'
  | 'event'
  | 'portrait'
  | 'commercial'
  | 'real_estate'
  | 'sports'
  | 'concert'
  | 'corporate'
  | 'other';

export interface User {
  id: string;
  email: string;
  password: string;
  accountType: AccountType;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  specialty: Specialty | null;
  equipment: string | null;
  stripeCustomerId: string | null;
  stripeConnectId: string | null;
  isSuspended: boolean;
  strikeCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioItem {
  id: string;
  userId: string;
  type: PortfolioItemType;
  url: string;
  thumbnailUrl: string | null;
  caption: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface Job {
  id: string;
  employerId: string;
  title: string;
  description: string;
  location: string;
  date: string;
  durationHours: number;
  budget: number;
  category: JobCategory;
  gearRequirements: string | null;
  status: JobStatus;
  selectedShooterId: string | null;
  postingFeePaymentId: string | null;
  escrowPaymentId: string | null;
  disputeWindowEndsAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  shooterId: string;
  note: string;
  status: ApplicationStatus;
  createdAt: string;
}

export interface Payment {
  id: string;
  type: PaymentType;
  payerId: string;
  payeeId: string | null;
  jobId: string;
  amount: number;
  status: PaymentStatus;
  stripePaymentIntentId: string;
  createdAt: string;
  releasedAt: string | null;
}

export interface Review {
  id: string;
  jobId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Dispute {
  id: string;
  jobId: string;
  initiatedBy: string;
  reason: string;
  isNoShow: boolean;
  status: DisputeStatus;
  resolutionNotes: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface Strike {
  id: string;
  userId: string;
  reason: StrikeReason;
  disputeId: string | null;
  issuedBy: string;
  notes: string;
  createdAt: string;
}

// Input types for creating/updating
export interface CreateUserInput {
  email: string;
  password: string;
  accountType: AccountType;
  fullName: string;
}

export interface UpdateProfileInput {
  fullName?: string;
  avatarUrl?: string | null;
  bio?: string | null;
  location?: string | null;
  specialty?: Specialty | null;
  equipment?: string | null;
}

export interface CreateJobInput {
  title: string;
  description: string;
  location: string;
  date: string;
  durationHours: number;
  budget: number;
  category: JobCategory;
  gearRequirements?: string | null;
}

export interface JobFilters {
  location?: string;
  category?: JobCategory;
  minBudget?: number;
  maxBudget?: number;
  dateFrom?: string;
  dateTo?: string;
  status?: JobStatus;
}

export interface ShooterFilters {
  location?: string;
  specialty?: Specialty;
  minRating?: number;
}

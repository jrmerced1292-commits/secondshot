import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'success' | 'warning' | 'destructive' | 'outline';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  destructive: 'bg-destructive/10 text-destructive',
  outline: 'border border-border text-muted-foreground',
};

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

// Job status badge helper
import { JobStatus, ApplicationStatus, PaymentStatus, DisputeStatus } from '@/types';

const jobStatusConfig: Record<JobStatus, { label: string; variant: BadgeVariant }> = {
  [JobStatus.DRAFT]: { label: 'Draft', variant: 'outline' },
  [JobStatus.OPEN]: { label: 'Open', variant: 'success' },
  [JobStatus.FILLED]: { label: 'Filled', variant: 'default' },
  [JobStatus.IN_PROGRESS]: { label: 'In Progress', variant: 'warning' },
  [JobStatus.COMPLETED]: { label: 'Completed', variant: 'success' },
  [JobStatus.DISPUTED]: { label: 'Disputed', variant: 'destructive' },
  [JobStatus.CANCELLED]: { label: 'Cancelled', variant: 'outline' },
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const config = jobStatusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

const appStatusConfig: Record<ApplicationStatus, { label: string; variant: BadgeVariant }> = {
  [ApplicationStatus.PENDING]: { label: 'Pending', variant: 'warning' },
  [ApplicationStatus.ACCEPTED]: { label: 'Accepted', variant: 'success' },
  [ApplicationStatus.REJECTED]: { label: 'Rejected', variant: 'destructive' },
  [ApplicationStatus.WITHDRAWN]: { label: 'Withdrawn', variant: 'outline' },
};

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const config = appStatusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

const paymentStatusConfig: Record<PaymentStatus, { label: string; variant: BadgeVariant }> = {
  [PaymentStatus.PENDING]: { label: 'Pending', variant: 'warning' },
  [PaymentStatus.HELD]: { label: 'Held in Escrow', variant: 'default' },
  [PaymentStatus.RELEASED]: { label: 'Released', variant: 'success' },
  [PaymentStatus.REFUNDED]: { label: 'Refunded', variant: 'outline' },
  [PaymentStatus.DISPUTED]: { label: 'Disputed', variant: 'destructive' },
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const config = paymentStatusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

const disputeStatusConfig: Record<DisputeStatus, { label: string; variant: BadgeVariant }> = {
  [DisputeStatus.OPEN]: { label: 'Open', variant: 'destructive' },
  [DisputeStatus.RESOLVED_EMPLOYER]: { label: 'Resolved — Employer', variant: 'success' },
  [DisputeStatus.RESOLVED_SHOOTER]: { label: 'Resolved — Shooter', variant: 'success' },
  [DisputeStatus.EXPIRED]: { label: 'Expired', variant: 'outline' },
};

export function DisputeStatusBadge({ status }: { status: DisputeStatus }) {
  const config = disputeStatusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useAllDisputes } from '@/hooks/use-disputes';
import { Card } from '@/components/ui/card';
import { Badge, DisputeStatusBadge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Avatar } from '@/components/ui/avatar';
import { AccountType, DisputeStatus } from '@/types';
import { formatDate, formatCurrency } from '@/lib/utils';
import { getJob, getUser, getAllStrikes, getShooters } from '@/lib/mock-db';

export default function AdminPage() {
  const { user } = useAuth();
  const { disputes } = useAllDisputes();

  if (user?.accountType !== AccountType.ADMIN) {
    return <EmptyState title="Not authorized" description="Admin access required" />;
  }

  const allStrikes = getAllStrikes();
  const allShooters = getShooters();
  const suspendedShooters = allShooters.filter((s) => s.isSuspended);
  const openDisputes = disputes.filter((d) => d.status === DisputeStatus.OPEN);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage disputes, strikes, and user moderation</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="text-center p-4">
          <p className="text-3xl font-bold">{openDisputes.length}</p>
          <p className="text-xs text-muted-foreground">Open Disputes</p>
        </Card>
        <Card className="text-center p-4">
          <p className="text-3xl font-bold">{disputes.length}</p>
          <p className="text-xs text-muted-foreground">Total Disputes</p>
        </Card>
        <Card className="text-center p-4">
          <p className="text-3xl font-bold">{allStrikes.length}</p>
          <p className="text-xs text-muted-foreground">Total Strikes</p>
        </Card>
        <Card className="text-center p-4">
          <p className="text-3xl font-bold text-destructive">{suspendedShooters.length}</p>
          <p className="text-xs text-muted-foreground">Suspended</p>
        </Card>
      </div>

      {/* Open Disputes */}
      <div>
        <h2 className="text-lg font-semibold tracking-tight mb-3">Open Disputes</h2>
        {openDisputes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No open disputes</p>
        ) : (
          <div className="space-y-3">
            {openDisputes.map((dispute) => {
              const job = getJob(dispute.jobId);
              const initiator = getUser(dispute.initiatedBy);
              return (
                <Link key={dispute.id} href={`/disputes/${dispute.id}`}>
                  <Card hover className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm truncate">{job?.title}</p>
                        <DisputeStatusBadge status={dispute.status} />
                        {dispute.isNoShow && <Badge variant="destructive">No-Show</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{dispute.reason}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Filed by {initiator?.fullName} — {formatDate(dispute.createdAt)}
                      </p>
                    </div>
                    {job && <p className="font-bold text-sm">{formatCurrency(job.budget)}</p>}
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Strikes */}
      <div>
        <h2 className="text-lg font-semibold tracking-tight mb-3">Recent Strikes</h2>
        {allStrikes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No strikes issued</p>
        ) : (
          <div className="space-y-2">
            {allStrikes.slice(0, 10).map((strike) => {
              const struckUser = getUser(strike.userId);
              return (
                <Card key={strike.id} className="flex items-center gap-3 p-4">
                  {struckUser && (
                    <Link href={`/admin/users/${struckUser.id}`} className="flex items-center gap-2">
                      <Avatar src={struckUser.avatarUrl} name={struckUser.fullName} size="sm" />
                      <span className="text-sm font-medium">{struckUser.fullName}</span>
                    </Link>
                  )}
                  <Badge variant="destructive">{strike.reason}</Badge>
                  <span className="text-xs text-muted-foreground ml-auto">{formatDate(strike.createdAt)}</span>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Flagged Users */}
      {suspendedShooters.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-3">Suspended Users</h2>
          <div className="space-y-2">
            {suspendedShooters.map((s) => (
              <Card key={s.id} className="flex items-center gap-3 p-4">
                <Avatar src={s.avatarUrl} name={s.fullName} size="sm" />
                <div>
                  <p className="text-sm font-medium">{s.fullName}</p>
                  <p className="text-xs text-muted-foreground">{s.email}</p>
                </div>
                <Badge variant="destructive" className="ml-auto">{s.strikeCount} strikes</Badge>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

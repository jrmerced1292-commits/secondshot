'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/ui/empty-state';
import { getUser, getStrikesForUser, addStrike } from '@/lib/mock-db';
import { AccountType, StrikeReason } from '@/types';
import { formatDate } from '@/lib/utils';
import { MAX_STRIKES } from '@/lib/constants';

export default function AdminUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user: admin } = useAuth();
  const toast = useToast();
  const [reason, setReason] = useState<StrikeReason>(StrikeReason.INAPPROPRIATE);
  const [notes, setNotes] = useState('');
  const [, setRefreshKey] = useState(0);

  if (admin?.accountType !== AccountType.ADMIN) {
    return <EmptyState title="Not authorized" />;
  }

  const targetUser = getUser(id);
  if (!targetUser) return <EmptyState title="User not found" />;

  const strikes = getStrikesForUser(id);

  const handleAddStrike = () => {
    if (!admin) return;
    addStrike(id, reason, null, admin.id, notes);
    setNotes('');
    setRefreshKey((k) => k + 1);
    toast.success('Strike issued');
  };

  return (
    <div className="space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to admin
      </Link>

      <div className="flex items-center gap-4">
        <Avatar src={targetUser.avatarUrl} name={targetUser.fullName} size="xl" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{targetUser.fullName}</h1>
          <p className="text-sm text-muted-foreground">{targetUser.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <Badge>{targetUser.accountType}</Badge>
            {targetUser.isSuspended && <Badge variant="destructive">Suspended</Badge>}
            <span className="text-sm text-muted-foreground">
              {targetUser.strikeCount}/{MAX_STRIKES} strikes
            </span>
          </div>
        </div>
      </div>

      {/* Strike History */}
      <div>
        <h2 className="text-lg font-semibold tracking-tight mb-3">Strike History</h2>
        {strikes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No strikes</p>
        ) : (
          <div className="space-y-2">
            {strikes.map((s) => (
              <Card key={s.id} className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="destructive">{s.reason}</Badge>
                  <span className="text-xs text-muted-foreground">{formatDate(s.createdAt)}</span>
                </div>
                <p className="text-sm">{s.notes}</p>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Issue Strike */}
      {!targetUser.isSuspended && (
        <Card>
          <h2 className="font-semibold mb-3">Issue Strike</h2>
          <div className="space-y-4">
            <Select
              label="Reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as StrikeReason)}
              options={[
                { value: StrikeReason.NO_SHOW, label: 'No-Show' },
                { value: StrikeReason.DISPUTE_LOSS, label: 'Dispute Loss' },
                { value: StrikeReason.INAPPROPRIATE, label: 'Inappropriate Behavior' },
                { value: StrikeReason.FRAUD, label: 'Fraud' },
              ]}
            />
            <Textarea
              label="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe the reason..."
              rows={3}
            />
            <Button variant="destructive" onClick={handleAddStrike} disabled={!notes.trim()}>
              Issue Strike ({targetUser.strikeCount + 1}/{MAX_STRIKES})
            </Button>
            {targetUser.strikeCount + 1 >= MAX_STRIKES && (
              <p className="text-sm text-destructive">This will suspend the user.</p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

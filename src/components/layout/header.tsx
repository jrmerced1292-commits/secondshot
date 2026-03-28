'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { AccountType } from '@/types';

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between px-6">
        <Link href={user ? '/jobs' : '/'} className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight">SecondShot</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {user && (
            <>
              <Link href="/jobs" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Jobs
              </Link>
              <Link href="/shooters" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Shooters
              </Link>
              <Link href="/my-jobs" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                My Jobs
              </Link>
              {user.accountType === AccountType.EMPLOYER && (
                <Link href="/jobs/new">
                  <Button size="sm">Post a Job</Button>
                </Link>
              )}
              {user.accountType === AccountType.ADMIN && (
                <Link href="/admin" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Admin
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <Avatar src={user.avatarUrl} name={user.fullName} size="sm" />
                <span className="hidden md:block text-sm font-medium">{user.fullName}</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                Log out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">Log in</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Sign up</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

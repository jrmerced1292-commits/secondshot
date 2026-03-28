'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { AccountType } from '@/types';
import { cn } from '@/lib/utils';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const toast = useToast();
  const [accountType, setAccountType] = useState<AccountType | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!accountType) errs.accountType = 'Select an account type';
    if (!fullName.trim()) errs.fullName = 'Name is required';
    if (!email.trim()) errs.email = 'Email is required';
    if (password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      signup({ email, password, fullName, accountType: accountType! });
      toast.success('Account created! Welcome to SecondShot.');
      router.push(accountType === AccountType.SHOOTER ? '/profile/edit' : '/jobs');
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
        <p className="mt-2 text-sm text-muted-foreground">Join the marketplace for camera talent</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-3">
          <p className="text-sm font-medium">I want to...</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAccountType(AccountType.EMPLOYER)}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border-2 p-6 transition-all cursor-pointer',
                accountType === AccountType.EMPLOYER
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground'
              )}
            >
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="text-sm font-medium">Hire talent</span>
              <span className="text-xs text-muted-foreground">Post jobs, find shooters</span>
            </button>
            <button
              type="button"
              onClick={() => setAccountType(AccountType.SHOOTER)}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border-2 p-6 transition-all cursor-pointer',
                accountType === AccountType.SHOOTER
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground'
              )}
            >
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-medium">Find work</span>
              <span className="text-xs text-muted-foreground">Browse jobs, get hired</span>
            </button>
          </div>
          {errors.accountType && <p className="text-sm text-destructive">{errors.accountType}</p>}
        </div>

        <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName} placeholder="Your full name" />
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="you@example.com" />
        <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} placeholder="At least 6 characters" />

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-foreground hover:underline">
          Log in
        </Link>
      </p>

      <Card className="bg-muted/50 border-dashed">
        <p className="text-xs text-muted-foreground text-center">
          Demo accounts: sarah@example.com / alex@example.com / admin@secondshot.com (password: password123)
        </p>
      </Card>
    </div>
  );
}

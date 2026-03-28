'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCreateJob } from '@/hooks/use-jobs';
import { usePostingFee, useEscrowDeposit } from '@/hooks/use-payments';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { JOB_CATEGORIES, POSTING_FEE_CENTS } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';
import { AccountType } from '@/types';

type Step = 'details' | 'payment' | 'confirm';

export default function NewJobPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { create, loading: creating } = useCreateJob();
  const { payPostingFee, loading: payingFee } = usePostingFee();
  const { depositEscrow, loading: depositing } = useEscrowDeposit();
  const toast = useToast();

  const [step, setStep] = useState<Step>('details');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [durationHours, setDurationHours] = useState('');
  const [budget, setBudget] = useState('');
  const [category, setCategory] = useState('');
  const [gearRequirements, setGearRequirements] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!user || user.accountType !== AccountType.EMPLOYER) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Only employers can post jobs.</p>
      </div>
    );
  }

  const budgetCents = Math.round(parseFloat(budget || '0') * 100);

  const validateDetails = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Required';
    if (!description.trim()) errs.description = 'Required';
    if (!location.trim()) errs.location = 'Required';
    if (!date) errs.date = 'Required';
    if (!durationHours || parseFloat(durationHours) <= 0) errs.durationHours = 'Must be > 0';
    if (!budget || parseFloat(budget) < 50) errs.budget = 'Minimum $50';
    if (!category) errs.category = 'Required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 'details' && validateDetails()) setStep('payment');
  };

  const handleSubmit = async () => {
    setStep('confirm');
    try {
      // Create the job
      const job = await create(user.id, {
        title,
        description,
        location,
        date: new Date(date).toISOString(),
        durationHours: parseFloat(durationHours),
        budget: budgetCents,
        category: category as 'wedding',
        gearRequirements: gearRequirements || null,
      });

      // Pay posting fee
      await payPostingFee(user.id, job.id);

      // Deposit escrow
      await depositEscrow(user.id, job.id, budgetCents);

      toast.success('Job posted successfully!');
      router.push(`/jobs/${job.id}`);
    } catch {
      toast.error('Something went wrong. Please try again.');
      setStep('payment');
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Post a Job</h1>
        <p className="text-sm text-muted-foreground mt-1">Find the perfect photographer or videographer</p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2">
        {(['details', 'payment', 'confirm'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === s ? 'bg-primary text-primary-foreground' :
              (['details', 'payment', 'confirm'].indexOf(step) > i) ? 'bg-success text-success-foreground' :
              'bg-muted text-muted-foreground'
            }`}>
              {i + 1}
            </div>
            <span className="text-sm font-medium capitalize hidden sm:block">{s}</span>
            {i < 2 && <div className="h-px w-8 bg-border" />}
          </div>
        ))}
      </div>

      {step === 'details' && (
        <div className="space-y-6">
          <Input label="Job Title" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} placeholder="e.g., Wedding Photographer Needed — Malibu Beach" />
          <Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} error={errors.description} placeholder="Describe the job, deliverables, and what you're looking for..." rows={5} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} error={errors.location} placeholder="City, State" />
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={errors.date} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Duration (hours)" type="number" value={durationHours} onChange={(e) => setDurationHours(e.target.value)} error={errors.durationHours} placeholder="e.g., 8" min="1" />
            <Input label="Budget ($)" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} error={errors.budget} placeholder="e.g., 2500" min="50" step="50" />
          </div>
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)} error={errors.category} options={JOB_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))} placeholder="Select a category" />
          <Textarea label="Gear Requirements (optional)" value={gearRequirements} onChange={(e) => setGearRequirements(e.target.value)} placeholder="e.g., Full-frame camera, 70-200mm lens" rows={2} />

          <Button onClick={handleNext} size="lg">Continue to Payment</Button>
        </div>
      )}

      {step === 'payment' && (
        <div className="space-y-6">
          <Card>
            <h2 className="font-semibold mb-4">Payment Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Posting fee</span>
                <span className="font-medium">{formatCurrency(POSTING_FEE_CENTS)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gig payment (held in escrow)</span>
                <span className="font-medium">{formatCurrency(budgetCents)}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="font-semibold">Total charged now</span>
                <span className="font-bold text-lg">{formatCurrency(POSTING_FEE_CENTS + budgetCents)}</span>
              </div>
            </div>
          </Card>

          <Card className="bg-muted/50">
            <h3 className="font-medium text-sm mb-3">Mock Payment</h3>
            <div className="space-y-3">
              <Input label="Card Number" value="4242 4242 4242 4242" disabled />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Expiry" value="12/28" disabled />
                <Input label="CVC" value="123" disabled />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              This is a mock payment. No real charges will be made.
            </p>
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep('details')}>Back</Button>
            <Button onClick={handleSubmit} loading={payingFee || depositing || creating} size="lg">
              Pay {formatCurrency(POSTING_FEE_CENTS + budgetCents)} & Post Job
            </Button>
          </div>
        </div>
      )}

      {step === 'confirm' && (
        <div className="text-center py-8">
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Processing payment and posting your job...</p>
        </div>
      )}
    </div>
  );
}

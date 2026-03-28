'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/layout/footer';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/jobs');
    }
  }, [user, loading, router]);

  if (loading || user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="flex items-center justify-between px-6 py-4 sm:px-8">
        <span className="text-xl font-bold tracking-tight">SecondShot</span>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm">Log in</Button>
          </Link>
          <Link href="/signup">
            <Button size="sm">Sign up</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-24 sm:py-32 text-center">
        <h1 className="text-5xl sm:text-7xl font-bold tracking-tight leading-[1.05] max-w-4xl">
          The marketplace for<br />camera talent
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed">
          Connect with professional photographers and videographers. Post a job, browse portfolios, book the perfect shooter for your next event.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-4 mt-10">
          <Link href="/signup">
            <Button size="lg" className="text-base px-8 h-14">
              Get started free
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="lg" className="text-base px-8 h-14">
              Browse as demo
            </Button>
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Free for shooters. $30 per job posting for employers.
        </p>
      </section>

      {/* How it works */}
      <section className="border-t border-border py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-center mb-16">How it works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-12 sm:gap-8">
            {[
              {
                step: '01',
                title: 'Post or browse',
                description: 'Employers post jobs with event details, budget, and gear requirements. Shooters browse and filter by location, rate, and category.',
              },
              {
                step: '02',
                title: 'Apply & select',
                description: 'Shooters apply with a note. Employers review portfolios, ratings, and bios — then select their top pick. Both get confirmation.',
              },
              {
                step: '03',
                title: 'Shoot & get paid',
                description: 'Funds are held in escrow. After the job, payment releases automatically within 24 hours. Shooters keep 90% of the gig rate.',
              },
            ].map((item) => (
              <div key={item.step} className="text-center sm:text-left">
                <span className="text-5xl font-bold text-muted-foreground/20">{item.step}</span>
                <h3 className="text-xl font-semibold mt-4 mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For shooters / For employers */}
      <section className="border-t border-border py-24 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="text-2xl font-bold tracking-tight">For Shooters</h3>
            <ul className="space-y-3">
              {[
                'Create a free portfolio — up to 10 photos and 4 videos',
                'Browse and apply to jobs in your area',
                'Get hired based on your work, not just your resume',
                'Secure payment through escrow — always get paid',
                'Build your reputation with ratings and reviews',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <svg className="h-5 w-5 text-foreground shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/signup">
              <Button variant="outline" size="lg">Join as a shooter</Button>
            </Link>
          </div>
          <div className="space-y-6">
            <h3 className="text-2xl font-bold tracking-tight">For Employers</h3>
            <ul className="space-y-3">
              {[
                'Post a job for just $30 — reach verified talent',
                'Review portfolios, ratings, and equipment lists',
                'Select the perfect shooter for your event',
                'Escrow protects your payment until the job is done',
                '24-hour dispute window for no-shows or issues',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <svg className="h-5 w-5 text-foreground shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/signup">
              <Button size="lg">Post your first job</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-foreground text-background py-24 px-6 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Ready to get started?</h2>
        <p className="mt-4 text-lg text-background/70 max-w-xl mx-auto">
          Join SecondShot today. Whether you&apos;re looking to hire or get hired, your next shoot starts here.
        </p>
        <div className="mt-8">
          <Link href="/signup">
            <Button size="lg" className="bg-background text-foreground hover:bg-background/90 text-base px-8 h-14">
              Create your account
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

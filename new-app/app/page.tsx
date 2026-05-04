'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Wallet, TrendingUp, BarChart3, Lock } from 'lucide-react';

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Wallet className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold">Expense Tracker</span>
          </div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
          Take Control of Your Finances
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Track your expenses and income with ease. Get insights into your spending patterns and make smarter financial decisions.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/signup">
            <Button size="lg">Start Tracking</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">Sign In</Button>
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="bg-muted py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-background p-6 rounded-lg">
              <TrendingUp className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Track Expenses</h3>
              <p className="text-muted-foreground">
                Easily log your expenses and income with categories and notes.
              </p>
            </div>
            <div className="bg-background p-6 rounded-lg">
              <BarChart3 className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Visualize Trends</h3>
              <p className="text-muted-foreground">
                See your spending patterns with beautiful charts and analytics.
              </p>
            </div>
            <div className="bg-background p-6 rounded-lg">
              <Lock className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Secure & Private</h3>
              <p className="text-muted-foreground">
                Your data is encrypted and only accessible to you.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-3xl font-bold mb-6">Ready to start?</h2>
        <Link href="/signup">
          <Button size="lg">Create Free Account</Button>
        </Link>
      </div>
    </div>
  );
}

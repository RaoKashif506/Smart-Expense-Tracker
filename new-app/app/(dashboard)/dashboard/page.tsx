'use client';

import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import apiClient from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Share2,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardSummary {
  currentBalance: number;
  totalExpenses: number;
  totalIncome: number;
  monthlyExpenses: number;
  monthlyExpenseChangePercent: number;
  monthlyIncome: number;
  monthlyIncomeChangePercent: number;
}

interface CategoryBreakdownItem {
  category: string;
  amount: number;
  count: number;
}

interface RecentTransaction {
  _id: string;
  type: 'expense' | 'income';
  amount: number;
  category: string;
  description: string;
  date: string;
  notes?: string;
}

async function fetchSummary() {
  const response = await apiClient.get('/api/dashboard/summary');
  return response.data.data;
}

async function fetchCategoryBreakdown(type: string = 'expense') {
  const response = await apiClient.get('/api/dashboard/category-breakdown', { params: { type } });
  return response.data.data;
}

async function fetchRecentTransactions() {
  const response = await apiClient.get('/api/transactions', {
    params: {
      page: 1,
      limit: 10,
    },
  });
  return response.data.data;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export default function DashboardPage() {
  const { data: summary, isLoading: summaryLoading } = useQuery<DashboardSummary>({
    queryKey: ['dashboard', 'summary'],
    queryFn: fetchSummary,
  });

  const { data: categoryData } = useQuery<CategoryBreakdownItem[]>({
    queryKey: ['dashboard', 'category-breakdown'],
    queryFn: () => fetchCategoryBreakdown('expense'),
  });

  const { data: recentTransactions } = useQuery<RecentTransaction[]>({
    queryKey: ['dashboard', 'recent-transactions'],
    queryFn: fetchRecentTransactions,
  });

  const overviewMonth = format(new Date(), 'MMMM yyyy');
  const topCategories = (categoryData || []).slice(0, 5);
  const visibleTransactions = (recentTransactions || []).slice(0, 3);
  
  const categoryColors = ['#ef4444', '#f43f5e', '#f59e0b', '#10b981', '#3b82f6'];

  const formatDateSafe = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? 'Invalid Date' : format(date, 'M/d/yyyy');
    } catch {
      return 'Invalid Date';
    }
  };

  if (summaryLoading) {
    return (
      <div className="flex min-h-full items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-50 px-8 py-10">
      <div className="mx-auto w-full max-w-7xl">
        {/* Header */}
        <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900">Dashboard</h1>
            <p className="mt-1 text-lg font-medium text-slate-500">Overview for {overviewMonth}</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="h-11 rounded-xl border-slate-200 bg-white px-5 font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50">
              <Download className="mr-2.5 h-4 w-4" />
              Export
            </Button>
            <Button variant="outline" className="h-11 rounded-xl border-slate-200 bg-white px-5 font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50">
              <Share2 className="mr-2.5 h-4 w-4" />
              Share
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <Card className="overflow-hidden rounded-3xl border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">Monthly Balance</p>
                <p className="mt-2 text-3xl font-bold text-emerald-600">
                  {formatCurrency(summary?.currentBalance || 0)}
                </p>
                <p className="mt-2 text-sm font-medium text-slate-400">Income - Expenses</p>
              </div>
              <div className="rounded-2xl border border-blue-50 bg-blue-50 p-4 text-blue-600">
                <Wallet className="h-7 w-7" />
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden rounded-3xl border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">Total Income</p>
                <p className="mt-2 text-3xl font-bold text-emerald-600">
                  {formatCurrency(summary?.totalIncome || 0)}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-400">
                  <TrendingUp className="h-4 w-4 text-emerald-500" />
                  This month
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-50 bg-emerald-50 p-4 text-emerald-500">
                <TrendingUp className="h-7 w-7" />
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden rounded-3xl border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">Total Expenses</p>
                <p className="mt-2 text-3xl font-bold text-red-500">
                  {formatCurrency(summary?.totalExpenses || 0)}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-400">
                  <TrendingDown className="h-4 w-4 text-red-400" />
                  This month
                </p>
              </div>
              <div className="rounded-2xl border border-red-50 bg-red-50 p-4 text-red-500">
                <TrendingDown className="h-7 w-7" />
              </div>
            </div>
          </Card>
        </div>

        {/* Bottom Content */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Top Spending Categories */}
          <Card className="rounded-3xl border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-8 flex items-center gap-3">
              <Target className="h-6 w-6 text-slate-600" />
              <h2 className="text-xl font-bold text-slate-900">Top Spending Categories</h2>
            </div>

            <div className="space-y-4">
              {topCategories.length > 0 ? (
                topCategories.map((item, index) => (
                  <div key={item.category} className="group flex items-center justify-between rounded-2xl bg-slate-50 p-5 transition-all hover:bg-slate-100/80">
                    <div className="flex items-center gap-5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white shadow-sm">
                        {index + 1}
                      </div>
                      <div className="flex h-3 w-3 rounded-full" style={{ backgroundColor: categoryColors[index % categoryColors.length] }} />
                      <div>
                        <p className="text-lg font-bold text-slate-900">{item.category}</p>
                        <p className="text-sm font-medium text-slate-500">{item.count} transaction{item.count === 1 ? '' : 's'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-900">{formatCurrency(item.amount)}</p>
                      <p className="text-sm font-medium text-slate-400">spent</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-sm font-medium text-slate-500">No data available for this month</p>
                </div>
              )}
            </div>
          </Card>

          {/* Recent Transactions */}
          <Card className="rounded-3xl border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-8 flex items-center gap-3">
              <Wallet className="h-6 w-6 text-slate-600" />
              <h2 className="text-xl font-bold text-slate-900">Recent Transactions</h2>
            </div>

            <div className="space-y-4">
              {visibleTransactions.length > 0 ? (
                visibleTransactions.map((transaction) => {
                  const isExpense = transaction.type === 'expense';
                  return (
                    <div key={transaction._id} className="group flex items-center justify-between rounded-2xl bg-slate-50 p-5 transition-all hover:bg-slate-100/80">
                      <div className="flex items-center gap-5">
                        <div className={cn(
                          "flex h-12 w-12 items-center justify-center rounded-full shadow-sm",
                          isExpense ? "bg-red-50 text-red-500" : "bg-emerald-50 text-emerald-500"
                        )}>
                          {isExpense ? <TrendingDown className="h-6 w-6" /> : <TrendingUp className="h-6 w-6" />}
                        </div>
                        <div>
                          <p className="text-lg font-bold text-slate-900">{transaction.description}</p>
                          <p className="text-sm font-medium text-slate-500">{formatDateSafe(transaction.date)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={cn("text-lg font-bold", isExpense ? "text-red-500" : "text-emerald-600")}>
                          {isExpense ? '-' : '+'}{formatCurrency(transaction.amount)}
                        </p>
                        <Badge variant="secondary" className="mt-1 rounded-lg bg-slate-200/50 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          {transaction.category}
                        </Badge>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-sm font-medium text-slate-500">No recent transactions</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

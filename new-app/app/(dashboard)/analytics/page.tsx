'use client';

import { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  PlusCircle, 
  BarChart2, 
  LayoutGrid 
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export default function AnalyticsPage() {
  const [view, setView] = useState<'category' | 'daily'>('daily');

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics-summary'],
    queryFn: async () => {
      const response = await apiClient.get('/api/analytics/summary');
      return response.data.data;
    },
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Analytics</h1>
          <p className="text-slate-500 mt-1">Visualize your financial performance</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-[2rem] border-slate-100/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white overflow-hidden">
          <CardContent className="p-8">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-500">Total Income</p>
                <h3 className="text-3xl font-bold text-slate-900">
                  ${analytics?.totalIncome?.toLocaleString() || '0.00'}
                </h3>
              </div>
              <div className="p-3 bg-emerald-50 rounded-2xl">
                <TrendingUp className="h-6 w-6 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-slate-100/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white overflow-hidden">
          <CardContent className="p-8">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-500">Total Expenses</p>
                <h3 className="text-3xl font-bold text-slate-900">
                  ${analytics?.totalExpenses?.toLocaleString() || '0.00'}
                </h3>
              </div>
              <div className="p-3 bg-rose-50 rounded-2xl">
                <TrendingDown className="h-6 w-6 text-rose-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-slate-100/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white overflow-hidden">
          <CardContent className="p-8">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-500">Net Balance</p>
                <h3 className="text-3xl font-bold text-slate-900">
                  ${analytics?.netBalance?.toLocaleString() || '0.00'}
                </h3>
              </div>
              <div className="p-3 bg-slate-100 rounded-2xl">
                <PlusCircle className="h-6 w-6 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Toggle */}
      <div className="flex p-1 bg-slate-100/60 rounded-full w-fit">
        <button
          onClick={() => setView('category')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${
            view === 'category' 
              ? 'bg-white shadow-md text-slate-900' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          Category Breakdown
        </button>
        <button
          onClick={() => setView('daily')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${
            view === 'daily' 
              ? 'bg-white shadow-md text-slate-900' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <BarChart2 className="h-4 w-4" />
          Daily Expenses
        </button>
      </div>

      {/* Main Chart */}
      <Card className="rounded-[2.5rem] border-slate-100/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white overflow-hidden">
        <CardHeader className="px-8 pt-8 pb-4">
          <CardTitle className="text-lg font-bold text-slate-800">
            {view === 'daily' ? 'Daily Expenses (Last 7 Days)' : 'Category Breakdown'}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-8 pb-12">
          {view === 'daily' ? (
            <div className="h-[400px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.dailyExpenses || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="day" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  />
                  <Bar 
                    dataKey="amount" 
                    fill="#0f172a" 
                    radius={[6, 6, 0, 0]} 
                    barSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-slate-400 text-lg font-medium">No category data available</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Secondary Section */}
      <Card className="rounded-[2.5rem] border-slate-100/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white overflow-hidden">
        <CardHeader className="px-8 pt-8 pb-4">
          <CardTitle className="text-lg font-bold text-slate-800">Top Spending Categories</CardTitle>
        </CardHeader>
        <CardContent className="px-8 pb-12 flex flex-col items-center justify-center min-h-[150px]">
          <p className="text-slate-400 font-medium">No expense data available</p>
        </CardContent>
      </Card>
    </div>
  );
}

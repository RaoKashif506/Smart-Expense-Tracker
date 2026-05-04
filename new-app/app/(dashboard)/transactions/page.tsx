'use client';

import { List, Search, Filter, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { format } from 'date-fns';

export default function TransactionsPage() {
  const { data: transactions, isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const response = await apiClient.get('/api/transactions');
      return response.data.data;
    },
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Transactions</h1>
          <p className="text-slate-500 mt-1">Keep track of every cent you spend and earn</p>
        </div>
      </div>

      <Card className="rounded-[2.5rem] border-slate-100/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden bg-white">
        <CardHeader className="px-8 pt-8 pb-4">
          <CardTitle className="text-lg font-bold text-slate-800">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent className="px-8 pb-12">
          {!transactions || transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <p className="text-slate-400 text-lg font-medium">
                No transactions yet. Add your first transaction above!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((t: any) => (
                <div key={t._id} className="flex items-center justify-between p-5 rounded-2xl border border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {t.type === 'income' ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{t.category}</p>
                      <p className="text-sm text-slate-500 font-medium">{format(new Date(t.date), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-lg ${t.type === 'income' ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-400 font-medium truncate max-w-[150px]">{t.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

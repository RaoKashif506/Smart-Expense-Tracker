'use client';

import { TransactionForm } from '@/components/transactions/form';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { useRouter } from 'next/navigation';

export default function AddTransactionPage() {
  const router = useRouter();
  
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await apiClient.get('/api/transactions/categories/list');
      return response.data.data;
    },
  });

  return (
    <div className="max-w-2xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">New Transaction</h1>
        <p className="text-slate-500 mt-1">Fill in the details to record your finances</p>
      </div>
      
      <TransactionForm 
        categories={categories}
        onSuccess={() => {
          router.push('/transactions');
        }}
        onCancel={() => {
          router.back();
        }}
      />
    </div>
  );
}

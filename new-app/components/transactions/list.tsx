'use client';

import { useMutation } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Trash2, Edit } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Transaction {
  _id: string;
  type: 'expense' | 'income';
  amount: number;
  category: string;
  description: string;
  date: string;
  notes?: string;
  categoryDetails?: { color: string; icon: string };
}

interface TransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
  onRefresh: () => void;
  categories: any[];
}

export function TransactionList({
  transactions,
  isLoading,
  onRefresh,
  categories,
}: TransactionListProps) {
  const deleteTransaction = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/api/transactions/${id}`),
    onSuccess: () => onRefresh(),
  });

  if (isLoading) {
    return (
      <div className="flex h-32 items-center justify-center">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-muted-foreground">
        No transactions yet. Create your first transaction to get started.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((transaction) => {
        const category = transaction.categoryDetails || categories.find(
          (c) => c.name === transaction.category && c.type === transaction.type
        );
        const isExpense = transaction.type === 'expense';

        return (
          <div
            key={transaction._id}
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition"
          >
            <div className="flex items-center gap-4 flex-1">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                style={{ backgroundColor: category?.color || '#888888' }}
              >
                <span className="text-lg">{category?.icon || '•'}</span>
              </div>
              <div className="flex-1">
                <div className="font-medium">{transaction.description}</div>
                <div className="text-sm text-muted-foreground">
                  {transaction.category} •{' '}
                  {formatDistanceToNow(new Date(transaction.date), { addSuffix: true })}
                </div>
                {transaction.notes && (
                  <div className="text-xs text-muted-foreground mt-1">{transaction.notes}</div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className={`font-semibold text-lg ${isExpense ? 'text-red-600' : 'text-green-600'}`}>
                {isExpense ? '-' : '+'}${transaction.amount.toFixed(2)}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={deleteTransaction.isPending}
                  onClick={() => deleteTransaction.mutate(transaction._id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

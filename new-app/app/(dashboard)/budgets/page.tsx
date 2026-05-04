'use client';

import { useState } from 'react';
import { Target, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';

export default function BudgetsPage() {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');

  const { data: budgets, isLoading } = useQuery({
    queryKey: ['budgets'],
    queryFn: async () => {
      const response = await apiClient.get('/api/budgets');
      return response.data.data;
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await apiClient.get('/api/transactions/categories/list');
      return response.data.data;
    },
  });

  const createBudget = useMutation({
    mutationFn: (data: any) => apiClient.post('/api/budgets', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      setIsAdding(false);
      setCategory('');
      setAmount('');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !amount) return;
    createBudget.mutate({
      category,
      amount: parseFloat(amount),
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Budgets</h1>
          <p className="text-slate-500 mt-1">Set monthly limits to stay on track</p>
        </div>
      </div>

      <Card className="rounded-[2.5rem] border-slate-100/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden bg-white">
        <CardHeader className="flex flex-row items-center justify-between px-8 pt-8 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-100 rounded-xl">
              <Target className="h-5 w-5 text-slate-700" />
            </div>
            <CardTitle className="text-lg font-semibold text-slate-800">Budget Overview</CardTitle>
          </div>
          <Button 
            onClick={() => setIsAdding(true)}
            className="bg-slate-950 hover:bg-slate-900 text-white rounded-full px-6 gap-2 h-11 transition-all active:scale-95 shadow-lg shadow-slate-100"
          >
            <Plus className="h-4 w-4" />
            Add Budget
          </Button>
        </CardHeader>
        <CardContent className="px-8 pb-12">
          {isAdding && (
            <div className="mb-8 animate-in zoom-in-95 duration-200">
              <div className="p-8 rounded-[2rem] border border-slate-100 bg-slate-50/30 space-y-6">
                <h3 className="text-lg font-bold text-slate-900">Add New Budget</h3>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-slate-700 ml-1">Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="bg-slate-100/50 border-none h-12 rounded-xl px-4 text-slate-900">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-100">
                        {categories.filter((c: any) => c.type === 'expense').map((cat: any) => (
                          <SelectItem key={cat.name} value={cat.name} className="rounded-lg">
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-slate-700 ml-1">Monthly Limit</Label>
                    <Input 
                      type="number"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="bg-slate-100/50 border-none h-12 rounded-xl px-4 text-slate-900 placeholder:text-slate-400 font-medium"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button 
                    onClick={handleSubmit}
                    disabled={createBudget.isPending}
                    className="bg-slate-950 hover:bg-slate-900 text-white rounded-xl px-8 h-11 font-bold"
                  >
                    {createBudget.isPending ? 'Adding...' : 'Add Budget'}
                  </Button>
                  <Button 
                    onClick={() => setIsAdding(false)}
                    variant="ghost" 
                    className="rounded-xl px-8 h-11 font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}

          {!budgets || budgets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-slate-400 text-lg font-medium">
                No budgets set for this month. Click "Add Budget" to get started!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {budgets.map((budget: any) => (
                <div key={budget._id} className="p-6 rounded-3xl border border-slate-100 bg-white shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900">{budget.category}</span>
                    <span className="text-sm text-slate-500">{budget.month}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Budget Limit</span>
                      <span className="text-slate-900 font-bold">${budget.amount.toLocaleString()}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-900 w-[45%]" />
                    </div>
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

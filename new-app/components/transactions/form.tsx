'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  MinusCircle, 
  PlusCircle,
} from 'lucide-react';

interface TransactionFormProps {
  categories: any[];
  onSuccess: () => void;
  onCancel: () => void;
}

// Fallback categories in case the API is empty
const DEFAULT_FALLBACK_CATEGORIES = [
  { name: 'Food', type: 'expense', color: '#FF6B6B' },
  { name: 'Transport', type: 'expense', color: '#4ECDC4' },
  { name: 'Shopping', type: 'expense', color: '#FFE66D' },
  { name: 'Entertainment', type: 'expense', color: '#95E1D3' },
  { name: 'Bills', type: 'expense', color: '#F38181' },
  { name: 'Health', type: 'expense', color: '#AA96DA' },
  { name: 'Education', type: 'expense', color: '#FCBAD3' },
  { name: 'Other', type: 'expense', color: '#A8E6CF' },
  { name: 'Salary', type: 'income', color: '#6BCB77' },
  { name: 'Freelance', type: 'income', color: '#4D96FF' },
  { name: 'Investment', type: 'income', color: '#FFD93D' },
  { name: 'Gift', type: 'income', color: '#FF6B9D' },
  { name: 'Other', type: 'income', color: '#A8E6CF' },
];

export function TransactionForm({
  categories,
  onSuccess,
  onCancel,
}: TransactionFormProps) {
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');

  const createTransaction = useMutation({
    mutationFn: (data: any) => apiClient.post('/api/transactions', data),
    onSuccess: () => {
      onSuccess();
      setAmount('');
      setCategory('');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      setError('');
    },
    onError: (err: any) => {
      console.error('Transaction creation error:', err);
      if (!err.response) {
        setError('Backend server not reachable. Please restart the app by running "npm run dev" in your terminal.');
      } else {
        setError(err.response?.data?.error?.message || 'Failed to create transaction');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!amount || !category) {
      setError('Please fill in all required fields');
      return;
    }

    createTransaction.mutate({
      type,
      amount: parseFloat(amount),
      category,
      description: description || `${category} ${type}`,
      date: new Date(date).toISOString(),
    });
  };

  // Use API categories if available, otherwise use fallback
  const categoriesToUse = categories && categories.length > 0 ? categories : DEFAULT_FALLBACK_CATEGORIES;
  const relevantCategories = categoriesToUse.filter((c) => c.type === type);

  return (
    <div className="mx-auto w-full max-w-lg bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 overflow-hidden">
      <CardHeader className="px-8 pt-8 pb-6">
        <CardTitle className="text-xl font-bold tracking-tight text-slate-900">Add Transaction</CardTitle>
      </CardHeader>
      <CardContent className="px-8 pb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive" className="bg-red-50 text-red-900 border-red-100 rounded-2xl">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Type Toggle Pill */}
          <Tabs value={type} onValueChange={(v: any) => {
            setType(v);
            setCategory('');
          }} className="w-full">
            <TabsList className="grid w-full grid-cols-2 p-1 bg-slate-100/60 rounded-full h-[52px]">
              <TabsTrigger 
                value="expense" 
                className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-md gap-2.5 h-[44px] text-[15px] font-semibold transition-all"
              >
                <MinusCircle className="h-4.5 w-4.5" />
                Expense
              </TabsTrigger>
              <TabsTrigger 
                value="income" 
                className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-md gap-2.5 h-[44px] text-[15px] font-semibold transition-all"
              >
                <PlusCircle className="h-4.5 w-4.5" />
                Income
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-[14px] font-bold text-slate-800 ml-0.5">Amount</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0.00"
              step="0.01"
              className="bg-slate-50/80 border-none h-14 px-5 text-slate-900 placeholder:text-slate-400 text-lg font-medium focus-visible:ring-2 focus-visible:ring-slate-200/50 rounded-2xl"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          {/* Category Dropdown */}
          <div className="space-y-2">
            <Label htmlFor="category" className="text-[14px] font-bold text-slate-800 ml-0.5">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-slate-50/80 border-none h-14 px-5 text-slate-900 text-[15px] focus:ring-2 focus:ring-slate-200/50 rounded-2xl">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-100 shadow-xl">
                {relevantCategories.map((cat) => (
                  <SelectItem key={cat.name} value={cat.name} className="rounded-xl mx-1 my-0.5 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full shrink-0" 
                        style={{ backgroundColor: cat.color }} 
                      />
                      <span className="font-medium text-slate-700">{cat.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date" className="text-[14px] font-bold text-slate-800 ml-0.5">Date</Label>
            <Input
              id="date"
              type="date"
              className="bg-slate-50/80 border-none h-14 px-5 text-slate-900 text-[15px] focus-visible:ring-2 focus-visible:ring-slate-200/50 rounded-2xl"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-[14px] font-bold text-slate-800 ml-0.5">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Add a note..."
              className="bg-slate-50/80 border-none min-h-[100px] p-5 text-slate-900 placeholder:text-slate-400 text-[15px] focus-visible:ring-2 focus-visible:ring-slate-200/50 rounded-2xl resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <Button
              type="submit"
              className="w-full bg-slate-950 hover:bg-slate-900 text-white h-14 rounded-2xl font-bold text-base shadow-lg shadow-slate-200 transition-all active:scale-[0.98]"
              disabled={createTransaction.isPending}
            >
              {createTransaction.isPending ? 'Processing...' : `Add ${type === 'expense' ? 'Expense' : 'Income'}`}
            </Button>
          </div>
        </form>
      </CardContent>
    </div>
  );
}

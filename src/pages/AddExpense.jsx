import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import CategoryPicker from '@/components/CategoryPicker';
import DateField from '@/components/DateField';
import { useCategories, useRefresh } from '@/lib/api';
import { prependToList } from '@/lib/optimistic';
import { formatCurrencyExact } from '@/lib/money';

export default function AddExpense() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: categories = [] } = useCategories();
  const refresh = useRefresh(['expenses']);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState('');

  const parsedAmount = parseFloat(amount) || 0;

  const createExpense = useMutation({
    mutationFn: (payload) => base44.entities.Expense.create(payload),
    onMutate: async (payload) => {
      await qc.cancelQueries({ queryKey: ['expenses'] });
      const prev = qc.getQueriesData({ queryKey: ['expenses'] });
      const optimistic = { id: `optimistic-${Date.now()}`, created_date: new Date().toISOString(), ...payload };
      qc.setQueriesData({ queryKey: ['expenses'] }, (old) => prependToList(old, optimistic));
      return { prev };
    },
    onError: (_err, _payload, ctx) => {
      (ctx?.prev || []).forEach(([key, data]) => qc.setQueryData(key, data));
      setError('Could not save. Try again.');
    },
    onSuccess: () => {
      refresh();
      navigate('/');
    },
  });

  const save = () => {
    if (!categoryId) { setError('Pick a category'); return; }
    if (parsedAmount <= 0) { setError('Enter an amount'); return; }
    setError('');
    createExpense.mutate({ amount: parsedAmount, category_id: categoryId, note: note.trim(), date });
  };

  return (
    <div className="px-5 pt-6 min-h-screen flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate(-1)} className="text-sm text-muted-foreground">Cancel</button>
        <h1 className="text-lg font-semibold">Add expense</h1>
        <div className="w-12" />
      </div>

      <div className="text-center mb-6">
        <div className="text-6xl font-bold tracking-tight">
          {parsedAmount > 0 ? formatCurrencyExact(parsedAmount) : <span className="text-muted-foreground opacity-40">$0.00</span>}
        </div>
      </div>

      <Input
        type="number"
        inputMode="decimal"
        placeholder="0.00"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="text-center text-2xl h-14 mb-5"
        autoFocus
      />

      <div className="mb-5">
        <p className="text-sm text-muted-foreground mb-2">Category</p>
        <CategoryPicker categories={categories} value={categoryId} onChange={setCategoryId} />
      </div>

      <Input placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} className="h-12 mb-3" />
      <DateField value={date} onChange={(e) => setDate(e.target.value)} className="h-12 mb-2" />

      {error && <p className="text-sm text-red-500 mb-2 text-center">{error}</p>}

      <Button onClick={save} disabled={createExpense.isPending} className="h-14 text-base w-full mt-2" size="lg">
        {createExpense.isPending ? 'Saving…' : 'Save expense'}
      </Button>
    </div>
  );
}
import { useState } from 'react';
import { Check, Pause, Play, Plus, Trash2 } from 'lucide-react';
import { Cadence, RecurringRule, TxKind } from '../types';
import { fmtMoney, fmtShortDate, todayIso } from '../lib/format';

interface Props {
  rules: RecurringRule[];
  currency: string;
  onAdd: (rule: Omit<RecurringRule, 'id'>) => void;
  onToggle: (id: string) => void;
  onLogNext: (rule: RecurringRule) => void;
  onDelete: (id: string) => void;
}

export function RecurringPanel({ rules, currency, onAdd, onToggle, onLogNext, onDelete }: Props) {
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [kind, setKind] = useState<TxKind>('expense');
  const [cadence, setCadence] = useState<Cadence>('monthly');
  const [nextDate, setNextDate] = useState(todayIso);
  const sorted = [...rules].sort((a, b) => a.nextDate.localeCompare(b.nextDate));

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(amount);
    if (!label.trim() || !(num > 0)) return;
    onAdd({ label: label.trim(), amount: Math.round(num * 100) / 100, kind, category: kind === 'income' ? 'income' : 'housing', cadence, nextDate, active: true });
    setLabel(''); setAmount(''); setAdding(false);
  }

  return (
    <section className="bg-white border border-[#e7e2da] rounded-lg overflow-hidden">
      <div className="p-3 border-b border-[#e7e2da] flex items-center justify-between">
        <h2 className="text-sm font-semibold">Recurring bills &amp; pay</h2>
        <button type="button" onClick={() => setAdding((v) => !v)} className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded border border-[#e7e2da] hover:bg-[#faf8f5]"><Plus className="w-3.5 h-3.5" /> New</button>
      </div>
      {adding && (
        <form onSubmit={handleAdd} className="p-3 border-b border-[#e7e2da] bg-[#faf8f5] space-y-2">
          <div className="flex gap-2">
            <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Rent, paycheck..." className="flex-1 min-w-0 px-2 py-1 text-xs bg-white border border-[#e7e2da] rounded" />
            <input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="w-20 px-2 py-1 text-xs bg-white border border-[#e7e2da] rounded tabular-nums" />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <select value={kind} onChange={(e) => setKind(e.target.value as TxKind)} className="px-2 py-1 text-xs bg-white border border-[#e7e2da] rounded"><option value="expense">Bill</option><option value="income">Pay</option></select>
            <select value={cadence} onChange={(e) => setCadence(e.target.value as Cadence)} className="px-2 py-1 text-xs bg-white border border-[#e7e2da] rounded"><option value="monthly">Monthly</option><option value="biweekly">Biweekly</option><option value="weekly">Weekly</option></select>
            <input type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} className="px-2 py-1 text-xs bg-white border border-[#e7e2da] rounded" />
            <button type="submit" className="ml-auto px-2.5 py-1 text-xs font-medium rounded bg-[#1c1917] text-[#faf8f5]">Save</button>
          </div>
        </form>
      )}
      <div className="divide-y divide-[#f1ede6]">
        {sorted.map((r) => (
          <div key={r.id} className={`px-3 py-2 flex items-center justify-between gap-2 ${r.active ? '' : 'opacity-50'}`}>
            <div className="min-w-0">
              <div className="text-sm truncate">{r.label}</div>
              <div className="text-[11px] text-[#78716c]">{r.cadence} · {fmtShortDate(r.nextDate)}</div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <span className={`text-xs tabular-nums font-medium mr-1 ${r.kind === 'income' ? 'text-[#2f6b4f]' : ''}`}>{r.kind === 'income' ? '+' : '-'}{fmtMoney(r.amount, currency)}</span>
              <button type="button" title="Log now" onClick={() => onLogNext(r)} className="p-1 rounded border border-[#e7e2da] text-[#57534e] hover:text-[#2f6b4f]"><Check className="w-3 h-3" /></button>
              <button type="button" title={r.active ? 'Pause' : 'Resume'} onClick={() => onToggle(r.id)} className="p-1 rounded border border-[#e7e2da] text-[#57534e]">{r.active ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}</button>
              <button type="button" title="Remove" onClick={() => onDelete(r.id)} className="p-1 text-[#a8a29e] hover:text-[#b91c1c]"><Trash2 className="w-3 h-3" /></button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

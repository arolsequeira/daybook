import { forwardRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { TxKind } from '../types';
import { parseQuickEntry } from '../lib/quickParse';
import { fmtMoney, todayIso } from '../lib/format';

interface Props {
  currency: string;
  onAdd: (entry: { date: string; label: string; amount: number; kind: TxKind; category: string }) => void;
}

export const QuickAddBar = forwardRef<HTMLInputElement, Props>(function QuickAddBar({ currency, onAdd }, inputRef) {
  const [raw, setRaw] = useState('');
  const [kind, setKind] = useState<TxKind>('expense');
  const [date, setDate] = useState(todayIso);
  const draft = parseQuickEntry(raw, kind);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.valid || draft.amount === null) return;
    onAdd({ date, label: draft.label, amount: draft.amount, kind: draft.kind, category: draft.category });
    setRaw('');
  }

  return (
    <form onSubmit={submit} className="bg-white border border-[#e7e2da] rounded-lg p-3 space-y-2">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="inline-flex rounded-md border border-[#e7e2da] bg-[#faf8f5] p-0.5 shrink-0">
          {(['expense', 'income'] as const).map((k) => (
            <button key={k} type="button" onClick={() => setKind(k)} className={`px-2.5 py-1 text-xs rounded font-medium capitalize ${kind === k ? (k === 'income' ? 'bg-[#2f6b4f] text-[#faf8f5]' : 'bg-[#1c1917] text-[#faf8f5]') : 'text-[#57534e]'}`}>{k}</button>
          ))}
        </div>
        <input ref={inputRef} type="text" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder='Quick entry: "groceries 42.50 #food" or "+invoice 600" (n)' className="flex-1 min-w-0 px-3 py-1.5 text-sm bg-[#faf8f5] border border-[#e7e2da] rounded-md focus:outline-none focus:border-[#1c1917]" />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" className="px-2.5 py-1.5 text-xs bg-[#faf8f5] border border-[#e7e2da] rounded-md" />
        <button type="submit" disabled={!draft.valid} className="inline-flex items-center justify-center gap-1 px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#1c1917] text-[#faf8f5] disabled:opacity-35"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>
      {raw.trim() && (
        <div className="flex items-center justify-between text-xs text-[#78716c]">
          {draft.valid && draft.amount !== null ? (
            <div className="flex items-center gap-2">
              <span className="text-[#1c1917] font-medium">{draft.label}</span>
              <span className="px-1.5 py-0.5 rounded bg-[#f3efe8] text-[#57534e]">#{draft.category}</span>
              <span className={`tabular-nums font-medium ${draft.kind === 'income' ? 'text-[#2f6b4f]' : 'text-[#1c1917]'}`}>{draft.kind === 'income' ? '+' : '-'}{fmtMoney(draft.amount, currency)}</span>
            </div>
          ) : <span>Include a label and amount, e.g. coffee 4.50</span>}
          <span>Enter to save</span>
        </div>
      )}
    </form>
  );
});

import { useState } from 'react';
import { Envelope, Transaction } from '../types';
import { currentMonthKey, fmtMoney } from '../lib/format';

interface Props {
  envelopes: Envelope[];
  transactions: Transaction[];
  currency: string;
  onUpdateCap: (category: string, cap: number) => void;
}

export function EnvelopePanel({ envelopes, transactions, currency, onUpdateCap }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draftCap, setDraftCap] = useState('');
  const monthKey = currentMonthKey();

  const spentMap = new Map<string, number>();
  for (const tx of transactions) {
    if (tx.kind === 'expense' && tx.date.startsWith(monthKey)) {
      spentMap.set(tx.category, (spentMap.get(tx.category) ?? 0) + tx.amount);
    }
  }

  const commit = (cat: string) => {
    const num = Number(draftCap);
    if (num > 0) onUpdateCap(cat, Math.round(num));
    setEditing(null);
  };

  return (
    <section className="bg-white border border-[#e7e2da] rounded-lg p-3 space-y-2.5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">Monthly envelopes</h2>
        <span className="text-[11px] text-[#78716c]">{monthKey}</span>
      </div>
      {envelopes.map((env) => {
        const spent = spentMap.get(env.category) ?? 0;
        const pct = Math.min(100, Math.round((spent / Math.max(1, env.monthlyCap)) * 100));
        const over = spent > env.monthlyCap;
        return (
          <div key={env.category} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium">#{env.category}</span>
              <div className="flex items-center gap-1 tabular-nums">
                <span className={over ? 'text-[#b91c1c] font-medium' : ''}>{fmtMoney(spent, currency)}</span>
                <span className="text-[#a8a29e]">/</span>
                {editing === env.category ? (
                  <input type="number" min="1" autoFocus value={draftCap} onChange={(e) => setDraftCap(e.target.value)} onBlur={() => commit(env.category)} onKeyDown={(e) => { if (e.key === 'Enter') commit(env.category); if (e.key === 'Escape') setEditing(null); }} className="w-16 px-1 py-0.5 text-xs border border-[#1c1917] rounded bg-[#faf8f5]" />
                ) : (
                  <button type="button" onClick={() => { setEditing(env.category); setDraftCap(String(env.monthlyCap)); }} className="text-[#78716c] hover:text-[#1c1917] underline decoration-dotted">{fmtMoney(env.monthlyCap, currency)}</button>
                )}
              </div>
            </div>
            <div className="h-1.5 rounded-full bg-[#f1ede6] overflow-hidden">
              <div className={`h-full ${over ? 'bg-[#b91c1c]' : pct > 80 ? 'bg-[#b45309]' : 'bg-[#2f6b4f]'}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </section>
  );
}

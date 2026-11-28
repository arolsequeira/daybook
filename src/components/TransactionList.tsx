import { forwardRef } from 'react';
import { Trash2 } from 'lucide-react';
import { Transaction } from '../types';
import { fmtMoney, fmtShortDate } from '../lib/format';

interface Props {
  transactions: Transaction[];
  currency: string;
  query: string;
  categoryFilter: string;
  onQueryChange: (val: string) => void;
  onCategoryChange: (cat: string) => void;
  onDelete: (id: string) => void;
}

export const TransactionList = forwardRef<HTMLInputElement, Props>(
  function TransactionList({ transactions, currency, onDelete }, _searchRef) {
    const sorted = [...transactions].sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));
    return (
      <section className="bg-white border border-[#e7e2da] rounded-lg overflow-hidden">
        <div className="p-3 border-b border-[#e7e2da] flex items-center gap-2">
          <h2 className="text-sm font-semibold">Ledger</h2>
          <span className="text-xs text-[#78716c] tabular-nums">{sorted.length}</span>
        </div>
        {sorted.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#78716c]">No transactions yet.</div>
        ) : (
          <div className="divide-y divide-[#f1ede6] max-h-[380px] overflow-y-auto">
            {sorted.map((tx) => (
              <div key={tx.id} className="px-3 py-2 flex items-center justify-between gap-3 hover:bg-[#faf8f5] group">
                <div className="min-w-0 flex items-center gap-3">
                  <span className="text-xs text-[#78716c] tabular-nums w-12 shrink-0">{fmtShortDate(tx.date)}</span>
                  <div className="min-w-0">
                    <div className="text-sm truncate">{tx.label}</div>
                    <div className="text-[11px] text-[#78716c]">#{tx.category}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-sm tabular-nums font-medium ${tx.kind === 'income' ? 'text-[#2f6b4f]' : ''}`}>{tx.kind === 'income' ? '+' : '-'}{fmtMoney(tx.amount, currency)}</span>
                  <button type="button" onClick={() => onDelete(tx.id)} aria-label={`Delete ${tx.label}`} className="p-1 text-[#a8a29e] hover:text-[#b91c1c]"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  },
);
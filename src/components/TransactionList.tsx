import { forwardRef, useMemo } from 'react';
import { Search, Trash2 } from 'lucide-react';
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
  function TransactionList({ transactions, currency, query, categoryFilter, onQueryChange, onCategoryChange, onDelete }, searchRef) {
    const categories = useMemo(() => ['all', ...Array.from(new Set(transactions.map((t) => t.category))).sort()], [transactions]);
    const filtered = useMemo(() => {
      const q = query.trim().toLowerCase();
      return transactions
        .filter((tx) => (categoryFilter === 'all' || tx.category === categoryFilter) && (!q || tx.label.toLowerCase().includes(q) || tx.category.includes(q) || tx.date.includes(q)))
        .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));
    }, [transactions, query, categoryFilter]);

    return (
      <section className="bg-white border border-[#e7e2da] rounded-lg overflow-hidden">
        <div className="p-3 border-b border-[#e7e2da] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Ledger</h2>
            <span className="text-xs text-[#78716c] tabular-nums">{filtered.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-44">
              <Search className="w-3.5 h-3.5 text-[#78716c] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input ref={searchRef} type="text" value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="Search (/)" className="w-full pl-8 pr-2 py-1 text-xs bg-[#faf8f5] border border-[#e7e2da] rounded-md focus:outline-none focus:border-[#1c1917]" />
            </div>
            <select value={categoryFilter} onChange={(e) => onCategoryChange(e.target.value)} aria-label="Filter category" className="px-2 py-1 text-xs bg-[#faf8f5] border border-[#e7e2da] rounded-md">
              {categories.map((c) => <option key={c} value={c}>{c === 'all' ? 'All tags' : `#${c}`}</option>)}
            </select>
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#78716c]">No matching transactions.</div>
        ) : (
          <div className="divide-y divide-[#f1ede6] max-h-[380px] overflow-y-auto">
            {filtered.map((tx) => (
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
                  <button type="button" onClick={() => onDelete(tx.id)} aria-label={`Delete ${tx.label}`} className="p-1 text-[#a8a29e] hover:text-[#b91c1c] sm:opacity-0 sm:group-hover:opacity-100"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  },
);

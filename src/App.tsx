import { useEffect, useMemo, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { AppSettings, Envelope, RecurringRule, Transaction, TxKind } from './types';
import { useStoredState } from './hooks/useStoredState';
import { createSeedEnvelopes, createSeedRules, createSeedTransactions, DEFAULT_SETTINGS } from './lib/seed';
import { advanceRuleDate, buildForecast } from './lib/forecast';
import { parseTransactionsCsv, transactionsToCsv } from './lib/csv';
import { fmtMoney, fmtShortDate, todayIso, uid } from './lib/format';
import { QuickAddBar } from './components/QuickAddBar';
import { RunwayChart } from './components/RunwayChart';
import { TransactionList } from './components/TransactionList';
import { RecurringPanel } from './components/RecurringPanel';
import { EnvelopePanel } from './components/EnvelopePanel';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const [settings, setSettings] = useStoredState<AppSettings>('daybook.settings.v1', DEFAULT_SETTINGS);
  const [transactions, setTransactions] = useStoredState<Transaction[]>('daybook.tx.v1', createSeedTransactions);
  const [rules, setRules] = useStoredState<RecurringRule[]>('daybook.rules.v1', createSeedRules);
  const [envelopes, setEnvelopes] = useStoredState<Envelope[]>('daybook.envelopes.v1', createSeedEnvelopes);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const quickRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || settingsOpen) return;
      if (e.key === 'n') { e.preventDefault(); quickRef.current?.focus(); }
      else if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [settingsOpen]);

  const forecast = useMemo(
    () => buildForecast(settings.openingBalance, transactions, rules, settings.horizonDays),
    [settings.openingBalance, settings.horizonDays, transactions, rules],
  );

  const addTx = (entry: { date: string; label: string; amount: number; kind: TxKind; category: string }) =>
    setTransactions((prev) => [{ id: uid('tx'), ...entry }, ...prev]);

  const logNextRule = (rule: RecurringRule) => {
    addTx({ date: todayIso(), label: rule.label, amount: rule.amount, kind: rule.kind, category: rule.category });
    setRules((prev) => prev.map((r) => (r.id === rule.id ? { ...r, nextDate: advanceRuleDate(r.nextDate, r.cadence) } : r)));
  };

  function exportCsv() {
    const blob = new Blob([transactionsToCsv(transactions)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daybook-${todayIso()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importCsv(raw: string): number {
    const rows = parseTransactionsCsv(raw);
    if (rows.length > 0) setTransactions((prev) => [...rows, ...prev]);
    return rows.length;
  }

  const cur = settings.currency;

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#1c1917]">
      <header className="border-b border-[#e7e2da] bg-white">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <h1 className="text-base font-semibold tracking-tight">daybook</h1>
          <button type="button" onClick={() => setSettingsOpen(true)} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#e7e2da] hover:bg-[#faf8f5]">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Settings &amp; CSV
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-5 space-y-4">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-[#e7e2da] rounded-lg p-3">
            <div className="text-[11px] text-[#78716c]">Current balance</div>
            <div className="text-lg font-semibold tabular-nums mt-0.5">{fmtMoney(forecast.currentBalance, cur)}</div>
          </div>
          <div className="bg-white border border-[#e7e2da] rounded-lg p-3">
            <div className="text-[11px] text-[#78716c]">{settings.horizonDays}d lowest point</div>
            <div className={`text-lg font-semibold tabular-nums mt-0.5 ${forecast.lowestBalance < 0 ? 'text-[#b91c1c]' : ''}`}>{fmtMoney(forecast.lowestBalance, cur)}</div>
            <div className="text-[11px] text-[#78716c]">{fmtShortDate(forecast.lowestDate)}</div>
          </div>
          <div className="bg-white border border-[#e7e2da] rounded-lg p-3">
            <div className="text-[11px] text-[#78716c]">Safe daily spend</div>
            <div className="text-lg font-semibold tabular-nums text-[#2f6b4f] mt-0.5">{fmtMoney(forecast.safeDailySpend, cur)}</div>
          </div>
          <div className="bg-white border border-[#e7e2da] rounded-lg p-3">
            <div className="text-[11px] text-[#78716c]">Upcoming bills / pay</div>
            <div className="text-sm font-semibold tabular-nums mt-1">
              <span className="text-[#b91c1c]">-{fmtMoney(forecast.upcomingBillsTotal, cur)}</span>
              <span className="text-[#a8a29e] mx-1.5">/</span>
              <span className="text-[#2f6b4f]">+{fmtMoney(forecast.upcomingIncomeTotal, cur)}</span>
            </div>
          </div>
        </section>

        <QuickAddBar ref={quickRef} currency={cur} onAdd={addTx} />

        <section className="bg-white border border-[#e7e2da] rounded-lg p-3.5">
          <div className="flex items-baseline justify-between mb-2">
            <h2 className="text-sm font-semibold">{settings.horizonDays}-day balance runway</h2>
            <span className="text-xs text-[#78716c] tabular-nums">End: {fmtMoney(forecast.endBalance, cur)}</span>
          </div>
          <RunwayChart points={forecast.points} currency={cur} lowestDate={forecast.lowestDate} />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          <div className="lg:col-span-2">
            <TransactionList ref={searchRef} transactions={transactions} currency={cur} query={query} categoryFilter={categoryFilter} onQueryChange={setQuery} onCategoryChange={setCategoryFilter} onDelete={(id) => setTransactions((p) => p.filter((t) => t.id !== id))} />
          </div>
          <div className="space-y-4">
            <RecurringPanel rules={rules} currency={cur} onAdd={(r) => setRules((p) => [...p, { id: uid('rule'), ...r }])} onToggle={(id) => setRules((p) => p.map((r) => (r.id === id ? { ...r, active: !r.active } : r)))} onLogNext={logNextRule} onDelete={(id) => setRules((p) => p.filter((r) => r.id !== id))} />
            <EnvelopePanel envelopes={envelopes} transactions={transactions} currency={cur} onUpdateCap={(cat, cap) => setEnvelopes((p) => p.map((e) => (e.category === cat ? { ...e, monthlyCap: cap } : e)))} />
          </div>
        </div>
      </main>

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSaveSettings={setSettings}
        onExportCsv={exportCsv}
        onImportCsv={importCsv}
        onResetSample={() => { setSettings(DEFAULT_SETTINGS); setTransactions(createSeedTransactions()); setRules(createSeedRules()); setEnvelopes(createSeedEnvelopes()); }}
      />
    </div>
  );
}

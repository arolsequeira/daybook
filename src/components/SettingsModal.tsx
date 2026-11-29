import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { AppSettings } from '../types';

interface Props {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onSaveSettings: (next: AppSettings) => void;
  onExportCsv: () => void;
  onImportCsv: (raw: string) => number;
  onResetSample: () => void;
}

export function SettingsModal({ open, settings, onClose, onSaveSettings, onExportCsv, onImportCsv, onResetSample }: Props) {
  const [balance, setBalance] = useState(String(settings.openingBalance));
  const [horizon, setHorizon] = useState<30 | 60 | 90>(settings.horizonDays);
  const [currency, setCurrency] = useState(settings.currency);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setBalance(String(settings.openingBalance));
    setHorizon(settings.horizonDays);
    setCurrency(settings.currency);
    setMsg('');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, settings, onClose]);

  if (!open) return null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(balance);
    if (Number.isNaN(num)) return;
    onSaveSettings({ openingBalance: Math.round(num * 100) / 100, horizonDays: horizon, currency: currency.trim() || '$' });
    onClose();
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const count = onImportCsv(await file.text());
    setMsg(count > 0 ? `Imported ${count} rows.` : 'No valid rows.');
    e.target.value = '';
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#1c1917]/35 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#faf8f5] border border-[#e7e2da] rounded-lg p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Settings &amp; data</h2>
          <button type="button" onClick={onClose} aria-label="Close"><X className="w-4 h-4 text-[#78716c]" /></button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs text-[#57534e]">Starting balance</span>
            <input type="number" step="0.01" value={balance} onChange={(e) => setBalance(e.target.value)} className="w-full px-3 py-1.5 text-sm bg-white border border-[#e7e2da] rounded-md tabular-nums" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs text-[#57534e]">Window</span>
              <select value={horizon} onChange={(e) => setHorizon(Number(e.target.value) as 30 | 60 | 90)} className="w-full px-2.5 py-1.5 text-sm bg-white border border-[#e7e2da] rounded-md">
                <option value={30}>30 days</option><option value={60}>60 days</option><option value={90}>90 days</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[#57534e]">Currency</span>
              <input type="text" maxLength={3} value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full px-3 py-1.5 text-sm bg-white border border-[#e7e2da] rounded-md" />
            </label>
          </div>
          <button type="submit" className="w-full py-1.5 text-xs font-medium rounded-md bg-[#1c1917] text-[#faf8f5]">Save</button>
        </form>
        <div className="pt-3 border-t border-[#e7e2da] flex flex-wrap gap-2">
          <button type="button" onClick={onExportCsv} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-white border border-[#e7e2da] rounded-md"><Download className="w-3.5 h-3.5" /> Export CSV</button>
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-white border border-[#e7e2da] rounded-md"><Upload className="w-3.5 h-3.5" /> Import CSV</button>
          <button type="button" onClick={() => { onResetSample(); setMsg('Reset done.'); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-white border border-[#e7e2da] rounded-md text-[#b91c1c]"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={onFile} className="hidden" />
        </div>
        {msg && <p className="text-xs text-[#2f6b4f]">{msg}</p>}
      </div>
    </div>
  );
}

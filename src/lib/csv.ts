import { Transaction, TxKind } from '../types';
import { uid } from './format';

const esc = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function transactionsToCsv(transactions: Transaction[]): string {
  const rows = transactions.map((t) => [t.date, esc(t.label), t.kind, t.amount.toFixed(2), esc(t.category)].join(','));
  return ['date,label,kind,amount,category', ...rows].join('\n');
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cur += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ',') { out.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

export function parseTransactionsCsv(raw: string): Transaction[] {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const imported: Transaction[] = [];
  for (let i = 1; i < lines.length; i++) {
    const [date, label, kindRaw, amtRaw, cat = 'general'] = splitCsvLine(lines[i]);
    const amount = Math.abs(Number(amtRaw));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !label || !(amount > 0)) continue;
    const kind: TxKind = kindRaw === 'income' ? 'income' : 'expense';
    imported.push({ id: uid('tx'), date, label, kind, amount: Math.round(amount * 100) / 100, category: cat.toLowerCase() || 'general' });
  }
  return imported;
}

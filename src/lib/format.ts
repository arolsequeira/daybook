export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function addMonthsSafe(isoDate: string, months: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const idx = m - 1 + months;
  const yr = y + Math.floor(idx / 12);
  const mo = ((idx % 12) + 12) % 12;
  // clamp so Jan 31 -> Feb 28 instead of rolling into March
  const lastDay = new Date(yr, mo + 1, 0).getDate();
  return `${yr}-${String(mo + 1).padStart(2, '0')}-${String(Math.min(d, lastDay)).padStart(2, '0')}`;
}

export function fmtMoney(value: number, currency = '$', showSign = false): string {
  const s = Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (value < 0) return `-${currency}${s}`;
  if (showSign && value > 0) return `+${currency}${s}`;
  return `${currency}${s}`;
}

export function fmtShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

export const currentMonthKey = () => todayIso().slice(0, 7);

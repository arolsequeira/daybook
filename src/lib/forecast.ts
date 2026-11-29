import { Cadence, DayPoint, ForecastSummary, RecurringRule, Transaction } from '../types';
import { addDays, addMonthsSafe, todayIso } from './format';

export function advanceRuleDate(isoDate: string, cadence: Cadence): string {
  if (cadence === 'weekly') return addDays(isoDate, 7);
  if (cadence === 'biweekly') return addDays(isoDate, 14);
  return addMonthsSafe(isoDate, 1);
}

export function computeCurrentBalance(opening: number, txs: Transaction[], asOf = todayIso()): number {
  let bal = opening;
  for (const t of txs) {
    if (t.date <= asOf) bal += t.kind === 'income' ? t.amount : -t.amount;
  }
  return Math.round(bal * 100) / 100;
}

export function buildForecast(opening: number, txs: Transaction[], rules: RecurringRule[], horizonDays: number, startDate = todayIso()): ForecastSummary {
  const endDate = addDays(startDate, horizonDays);
  const currentBalance = computeCurrentBalance(opening, txs, startDate);
  const map = new Map<string, DayPoint['events']>();
  const push = (d: string, ev: DayPoint['events'][number]) => { const l = map.get(d); if (l) l.push(ev); else map.set(d, [ev]); };

  let upcomingBillsTotal = 0;
  let upcomingIncomeTotal = 0;

  for (const t of txs) {
    if (t.date > startDate && t.date <= endDate) {
      push(t.date, { label: t.label, amount: t.amount, kind: t.kind });
      if (t.kind === 'expense') upcomingBillsTotal += t.amount; else upcomingIncomeTotal += t.amount;
    }
  }

  for (const r of rules) {
    if (!r.active) continue;
    let cur = r.nextDate;
    for (let g = 0; cur < startDate && g < 120; g++) cur = advanceRuleDate(cur, r.cadence);
    for (let g = 0; cur <= endDate && g < 240; g++) {
      push(cur, { label: r.label, amount: r.amount, kind: r.kind });
      if (r.kind === 'expense') upcomingBillsTotal += r.amount; else upcomingIncomeTotal += r.amount;
      cur = advanceRuleDate(cur, r.cadence);
    }
  }

  const points: DayPoint[] = [];
  let running = currentBalance;
  let lowestBalance = currentBalance;
  let lowestDate = startDate;

  for (let i = 0; i <= horizonDays; i++) {
    const date = addDays(startDate, i);
    const events = i === 0 ? [] : (map.get(date) ?? []);
    const delta = events.reduce((s, e) => s + (e.kind === 'income' ? e.amount : -e.amount), 0);
    running = Math.round((running + delta) * 100) / 100;
    if (running < lowestBalance) { lowestBalance = running; lowestDate = date; }
    points.push({ date, balance: running, delta, events });
  }

  return {
    points,
    currentBalance,
    lowestBalance,
    lowestDate,
    endBalance: points[points.length - 1]?.balance ?? currentBalance,
    safeDailySpend: Math.max(0, Math.floor((lowestBalance / Math.max(1, horizonDays)) * 100) / 100),
    upcomingBillsTotal: Math.round(upcomingBillsTotal * 100) / 100,
    upcomingIncomeTotal: Math.round(upcomingIncomeTotal * 100) / 100,
  };
}

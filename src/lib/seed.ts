import { AppSettings, Envelope, RecurringRule, Transaction } from '../types';
import { addDays, todayIso } from './format';

export const DEFAULT_SETTINGS: AppSettings = {
  openingBalance: 1840,
  horizonDays: 30,
  currency: '$',
};

export function createSeedTransactions(): Transaction[] {
  const t = todayIso();
  return [
    { id: 'tx_1', date: addDays(t, -9), label: 'Freelance sprint - Nord Studio', amount: 920, kind: 'income', category: 'income' },
    { id: 'tx_2', date: addDays(t, -7), label: "Trader Joe's run", amount: 64.35, kind: 'expense', category: 'food' },
    { id: 'tx_3', date: addDays(t, -5), label: 'Metro monthly pass', amount: 58, kind: 'expense', category: 'transit' },
    { id: 'tx_4', date: addDays(t, -3), label: 'Cortado & bagel', amount: 8.75, kind: 'expense', category: 'food' },
    { id: 'tx_5', date: addDays(t, -1), label: 'Desk lamp', amount: 34.5, kind: 'expense', category: 'general' },
    { id: 'tx_6', date: t, label: 'Ramen with Sam', amount: 19.4, kind: 'expense', category: 'food' },
  ];
}

export function createSeedRules(): RecurringRule[] {
  const t = todayIso();
  return [
    { id: 'r_1', label: 'Room share & utilities', amount: 780, kind: 'expense', category: 'housing', cadence: 'monthly', nextDate: addDays(t, 5), active: true },
    { id: 'r_2', label: 'Studio paycheck', amount: 680, kind: 'income', category: 'income', cadence: 'biweekly', nextDate: addDays(t, 7), active: true },
    { id: 'r_3', label: 'Fiber internet', amount: 45, kind: 'expense', category: 'housing', cadence: 'monthly', nextDate: addDays(t, 11), active: true },
    { id: 'r_4', label: 'Cloud & domain hosting', amount: 18, kind: 'expense', category: 'subscriptions', cadence: 'monthly', nextDate: addDays(t, 16), active: true },
  ];
}

export function createSeedEnvelopes(): Envelope[] {
  return [
    { category: 'food', monthlyCap: 320 },
    { category: 'transit', monthlyCap: 110 },
    { category: 'subscriptions', monthlyCap: 60 },
    { category: 'general', monthlyCap: 180 },
  ];
}

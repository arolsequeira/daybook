export type TxKind = 'expense' | 'income';
export type Cadence = 'weekly' | 'biweekly' | 'monthly';

export interface Transaction {
  id: string;
  date: string;
  label: string;
  amount: number;
  kind: TxKind;
  category: string;
}

export interface RecurringRule {
  id: string;
  label: string;
  amount: number;
  kind: TxKind;
  category: string;
  cadence: Cadence;
  nextDate: string;
  active: boolean;
}

export interface Envelope {
  category: string;
  monthlyCap: number;
}

export interface DayPoint {
  date: string;
  balance: number;
  delta: number;
  events: Array<{ label: string; amount: number; kind: TxKind }>;
}

export interface ForecastSummary {
  points: DayPoint[];
  currentBalance: number;
  lowestBalance: number;
  lowestDate: string;
  endBalance: number;
  safeDailySpend: number;
  upcomingBillsTotal: number;
  upcomingIncomeTotal: number;
}

export interface QuickDraft {
  label: string;
  amount: number | null;
  kind: TxKind;
  category: string;
  valid: boolean;
}

export interface AppSettings {
  openingBalance: number;
  horizonDays: 30 | 60 | 90;
  currency: string;
}

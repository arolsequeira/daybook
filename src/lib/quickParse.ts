import { QuickDraft, TxKind } from '../types';

const HINTS: Array<[RegExp, string]> = [
  [/coffee|cafe|lunch|dinner|grocery|groceries|trader|bakery|pizza|food/i, 'food'],
  [/rent|lease|electric|water|gas|internet|fiber|utility/i, 'housing'],
  [/metro|train|bus|uber|lyft|fuel|parking|transit/i, 'transit'],
  [/paycheck|salary|invoice|freelance|refund|deposit/i, 'income'],
  [/spotify|icloud|github|domain|hosting|gym|sub/i, 'subscriptions'],
];

export function parseQuickEntry(raw: string, fallbackKind: TxKind): QuickDraft {
  let rest = raw.trim();
  if (!rest) return { label: '', amount: null, kind: fallbackKind, category: 'general', valid: false };

  let kind: TxKind = fallbackKind;
  if (rest.startsWith('+')) { kind = 'income'; rest = rest.slice(1).trim(); }
  else if (rest.startsWith('-')) { kind = 'expense'; rest = rest.slice(1).trim(); }

  let tag = '';
  rest = rest.replace(/#([a-z0-9_-]+)/gi, (_, t: string) => { tag = t.toLowerCase(); return ''; });

  const tokens = rest.trim().split(/\s+/).filter(Boolean);
  let amount: number | null = null;
  let amtIdx = -1;
  // scan backwards so "2am coffee 4.50" grabs 4.50, not 2
  for (let i = tokens.length - 1; i >= 0; i--) {
    const clean = tokens[i].replace(/^\$/, '').replace(/,/g, '');
    if (/^\d+(\.\d{1,2})?$/.test(clean) && Number(clean) > 0) {
      amount = Number(clean);
      amtIdx = i;
      break;
    }
  }

  const label = tokens.filter((_, i) => i !== amtIdx).join(' ').trim();
  const category = tag || (kind === 'income' ? 'income' : (HINTS.find(([re]) => re.test(label))?.[1] ?? 'general'));
  return { label, amount, kind, category, valid: !!(label && amount !== null) };
}

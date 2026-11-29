# daybook

Local-first cashflow ledger and recurring-bill runway planner. Data stays in browser `localStorage` with CSV import/export.

## Features

- Quick-entry parser (`coffee 4.75 #food`, `+invoice 600 #income`) with live tag preview
- 30 / 60 / 90-day balance runway chart with crunch-day detection and safe daily spend
- Recurring bills and paychecks (`weekly`, `biweekly`, `monthly`)
- Monthly spending envelopes with inline cap editing
- Shortcuts: `n` for quick entry, `/` for search, `Esc` to close modals

## Run locally

```bash
npm install
npm run dev
```

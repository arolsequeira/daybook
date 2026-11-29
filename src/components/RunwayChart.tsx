import { useState } from 'react';
import { DayPoint } from '../types';
import { fmtMoney, fmtShortDate } from '../lib/format';

export function RunwayChart({ points, currency, lowestDate }: { points: DayPoint[]; currency: string; lowestDate: string }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  if (points.length < 2) return null;

  const w = 680, h = 180, px = 10, py = 14;
  const vals = points.map((p) => p.balance);
  const rawMin = Math.min(...vals, 0), rawMax = Math.max(...vals, 100);
  const span = Math.max(100, rawMax - rawMin);
  const minV = rawMin - span * 0.08, maxV = rawMax + span * 0.08;
  const xAt = (i: number) => px + (i / (points.length - 1)) * (w - px * 2);
  const yAt = (v: number) => h - py - ((v - minV) / (maxV - minV)) * (h - py * 2);

  const line = `M ${points.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.balance).toFixed(1)}`).join(' L ')}`;
  const area = `${line} L ${xAt(points.length - 1).toFixed(1)},${h - py} L ${xAt(0).toFixed(1)},${h - py} Z`;
  const active = points[hoverIdx ?? points.length - 1];
  const lowIdx = points.findIndex((p) => p.date === lowestDate);
  const sliceW = (w - px * 2) / points.length;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-medium">{fmtShortDate(active.date)}</span>
          <span className="tabular-nums font-semibold">{fmtMoney(active.balance, currency)}</span>
          {active.delta !== 0 && (
            <span className={`tabular-nums ${active.delta > 0 ? 'text-[#2f6b4f]' : 'text-[#b91c1c]'}`}>
              ({fmtMoney(active.delta, currency, true)})
            </span>
          )}
        </div>
        <div className="text-[#57534e] truncate max-w-md">
          {active.events.length ? active.events.map((e) => e.label).join(', ') : 'Hover to inspect days'}
        </div>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44 overflow-visible" onMouseLeave={() => setHoverIdx(null)}>
        {rawMin <= 0 && rawMax >= 0 && <line x1={px} x2={w - px} y1={yAt(0)} y2={yAt(0)} stroke="#b91c1c" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />}
        <path d={area} fill="#2f6b4f" opacity="0.09" />
        <path d={line} fill="none" stroke="#2f6b4f" strokeWidth="2" strokeLinejoin="round" />
        {lowIdx >= 0 && <circle cx={xAt(lowIdx)} cy={yAt(points[lowIdx].balance)} r="3.5" fill={points[lowIdx].balance < 0 ? '#b91c1c' : '#b45309'} stroke="#faf8f5" strokeWidth="1.5" />}
        {hoverIdx !== null && (
          <>
            <line x1={xAt(hoverIdx)} x2={xAt(hoverIdx)} y1={py} y2={h - py} stroke="#d6d0c4" strokeWidth="1" />
            <circle cx={xAt(hoverIdx)} cy={yAt(points[hoverIdx].balance)} r="4" fill="#1c1917" stroke="#faf8f5" strokeWidth="1.5" />
          </>
        )}
        {points.map((p, i) => <rect key={p.date} x={xAt(i) - sliceW / 2} y={0} width={Math.max(4, sliceW)} height={h} fill="transparent" onMouseEnter={() => setHoverIdx(i)} />)}
      </svg>
    </div>
  );
}

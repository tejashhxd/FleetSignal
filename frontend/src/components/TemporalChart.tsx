import React, { useState } from 'react';
import { TemporalPoint } from '../types';

interface TemporalChartProps {
  weeks: TemporalPoint[];
  hasDenominator: boolean;
  changePointWeek: string | null;
}

export const TemporalChart: React.FC<TemporalChartProps> = ({
  weeks,
  hasDenominator,
  changePointWeek,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!weeks || weeks.length === 0) {
    return <div className="text-sm text-slate-500 py-8 text-center">No temporal data available.</div>;
  }

  const width = 680;
  const height = 220;
  const padL = 46;
  const padR = 20;
  const padT = 20;
  const padB = 32;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const targetVals = weeks.map((w) => w.target_rate_per_1k);
  const baseVals = weeks.map((w) => w.baseline_rate_per_1k);
  const maxVal = Math.max(...targetVals, ...baseVals, 0.5) * 1.15;

  const getX = (i: number) =>
    weeks.length === 1 ? padL + plotW / 2 : padL + (i / (weeks.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const targetPath = weeks
    .map((w, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(w.target_rate_per_1k).toFixed(1)}`)
    .join(' ');

  const basePath = weeks
    .map((w, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(w.baseline_rate_per_1k).toFixed(1)}`)
    .join(' ');

  const cpIdx = weeks.findIndex((w) => w.week === changePointWeek);

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-cyan-300 font-medium">
            <span className="w-3 h-0.5 bg-cyan-400 inline-block" />
            Target Cohort ({hasDenominator ? 'Rate / 1k' : 'Count'})
          </span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="w-3 h-0.5 bg-slate-500 border-b border-dashed inline-block" />
            Matched Baseline Cohort
          </span>
          {cpIdx >= 0 && (
            <span className="flex items-center gap-1.5 text-amber-300">
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
              Signal Trigger ({changePointWeek})
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          {hasDenominator ? 'Y-axis: Complaints per 1,000 in-service units' : 'Y-axis: Raw complaint count (no denominator)'}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        {/* Horizontal Grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
          const y = padT + plotH * (1 - t);
          const val = (maxVal * t).toFixed(hasDenominator ? 2 : 0);
          return (
            <g key={idx}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#1E293B" strokeDasharray="3 3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                {val}
              </text>
            </g>
          );
        })}

        {/* Change-point vertical line */}
        {cpIdx >= 0 && (
          <g>
            <line
              x1={getX(cpIdx)}
              y1={padT}
              x2={getX(cpIdx)}
              y2={padT + plotH}
              stroke="#F59E0B"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          </g>
        )}

        {/* Baseline path */}
        <path d={basePath} fill="none" stroke="#64748B" strokeWidth="1.75" strokeDasharray="5 4" />

        {/* Target path */}
        <path d={targetPath} fill="none" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />

        {/* Points & Interactive hover zones */}
        {weeks.map((w, i) => {
          const cx = getX(i);
          const cy = getY(w.target_rate_per_1k);
          const isHovered = hoverIdx === i;
          return (
            <g key={w.week}>
              <circle
                cx={cx}
                cy={cy}
                r={w.is_change_point ? 5 : isHovered ? 5 : 3.2}
                className={
                  w.is_change_point
                    ? 'fill-amber-400 stroke-amber-950 stroke-2'
                    : 'fill-cyan-400 stroke-slate-950 stroke-1'
                }
              />
              {(i === 0 || i === weeks.length - 1 || i % 2 === 0) && (
                <text
                  x={cx}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {w.week.replace('2026-', '')}
                </text>
              )}
              <rect
                x={cx - plotW / (weeks.length * 2)}
                y={padT}
                width={plotW / weeks.length}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-crosshair"
              />
            </g>
          );
        })}
      </svg>

      {hoverIdx !== null && weeks[hoverIdx] && (
        <div className="mt-2 px-3 py-2 rounded-lg bg-slate-900/95 border border-slate-700/80 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <span className="text-slate-200 font-semibold">{weeks[hoverIdx].week}</span>
          <span className="text-cyan-300">
            Target: {weeks[hoverIdx].target_count} cases ({weeks[hoverIdx].target_rate_per_1k} {hasDenominator ? '/1k' : 'raw'})
          </span>
          <span className="text-slate-400">
            Baseline: {weeks[hoverIdx].baseline_rate_per_1k} /1k
          </span>
          <span className="text-amber-300">
            Keyword-only hits: {weeks[hoverIdx].keyword_only_count}
          </span>
        </div>
      )}
    </div>
  );
};

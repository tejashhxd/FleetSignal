import React, { useId, useState } from 'react';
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
  const gradId = useId().replace(/:/g, '');

  if (!weeks || weeks.length === 0) {
    return <div className="text-sm text-[#64748B] py-8 text-center">No temporal data available.</div>;
  }

  const width = 700;
  const height = 240;
  const padL = 48;
  const padR = 24;
  const padT = 26;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const targetVals = weeks.map((w) => w.target_rate_per_1k);
  const baseVals = weeks.map((w) => w.baseline_rate_per_1k);
  const maxVal = Math.max(...targetVals, ...baseVals, 0.5) * 1.18;

  const getX = (i: number) =>
    weeks.length === 1 ? padL + plotW / 2 : padL + (i / (weeks.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const targetPoints = weeks.map((w, i) => ({ x: getX(i), y: getY(w.target_rate_per_1k) }));
  const basePoints = weeks.map((w, i) => ({ x: getX(i), y: getY(w.baseline_rate_per_1k) }));

  const buildSmoothPath = (pts: { x: number; y: number }[]) =>
    pts.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = pts[i - 1];
      const cx = ((prev.x + pt.x) / 2).toFixed(1);
      return `${acc} C ${cx} ${prev.y.toFixed(1)}, ${cx} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }, '');

  const targetPath = buildSmoothPath(targetPoints);
  const basePath = buildSmoothPath(basePoints);

  const areaPath = `${targetPath} L ${targetPoints[targetPoints.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${targetPoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const cpIdx = weeks.findIndex((w) => w.week === changePointWeek);

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-xs">
        <div className="flex flex-wrap items-center gap-5">
          <span className="flex items-center gap-2 text-[#0B192C] font-semibold">
            <span className="w-3.5 h-1 rounded-full bg-[#164B91] inline-block" />
            Target Cohort ({hasDenominator ? 'Rate / 1k' : 'Count'})
          </span>
          <span className="flex items-center gap-2 text-[#475569]">
            <span className="w-3.5 h-0.5 border-b-2 border-dashed border-[#7DD3FC] inline-block" />
            Matched Baseline Cohort
          </span>
          {cpIdx >= 0 && (
            <span className="flex items-center gap-2 text-[#0284C7] font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0EA5E9] ring-4 ring-[#E0F2FE] inline-block" />
              Change-Point ({changePointWeek})
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-[#64748B]">
          {hasDenominator
            ? 'Y-axis: Complaints per 1,000 in-service units'
            : 'Y-axis: Raw complaint count (no denominator)'}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id={`area-${gradId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
          const y = padT + plotH * (1 - t);
          const val = (maxVal * t).toFixed(hasDenominator ? 2 : 0);
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#E2ECFA"
                strokeDasharray={t === 0 ? undefined : '4 4'}
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-[#64748B] text-[10px] font-mono"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Change-point vertical beacon */}
        {cpIdx >= 0 && (
          <g>
            <line
              x1={getX(cpIdx)}
              y1={padT}
              x2={getX(cpIdx)}
              y2={padT + plotH}
              stroke="#0EA5E9"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <rect
              x={getX(cpIdx) - 42}
              y={4}
              width="84"
              height="18"
              rx="9"
              fill="#E0F2FE"
              stroke="#38BDF8"
              strokeOpacity="0.6"
            />
            <text
              x={getX(cpIdx)}
              y={16}
              textAnchor="middle"
              className="fill-[#0369A1] text-[9.5px] font-mono font-semibold"
            >
              INFLECTION
            </text>
          </g>
        )}

        {/* Shaded area under target */}
        <path d={areaPath} fill={`url(#area-${gradId})`} />

        {/* Baseline curve */}
        <path
          d={basePath}
          fill="none"
          stroke="#7DD3FC"
          strokeWidth="2"
          strokeDasharray="5 4"
        />

        {/* Target curve with draw-on animation */}
        <path
          key={weeks.map((w) => w.week).join('-')}
          d={targetPath}
          fill="none"
          stroke="#164B91"
          strokeWidth="2.8"
          strokeLinecap="round"
          className="animate-draw-stroke"
        />

        {/* Interactive hover vertical guide */}
        {hoverIdx !== null && (
          <line
            x1={getX(hoverIdx)}
            y1={padT}
            x2={getX(hoverIdx)}
            y2={padT + plotH}
            stroke="#164B91"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
        )}

        {/* Points & Interactive hover zones */}
        {weeks.map((w, i) => {
          const cx = getX(i);
          const cy = getY(w.target_rate_per_1k);
          const isHovered = hoverIdx === i;
          return (
            <g key={w.week}>
              {w.is_change_point && (
                <circle cx={cx} cy={cy} r="11" fill="#0EA5E9" fillOpacity="0.2" />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={w.is_change_point ? 5.5 : isHovered ? 5.5 : 3.5}
                fill={w.is_change_point ? '#0EA5E9' : '#164B91'}
                stroke="#FFFFFF"
                strokeWidth="2"
                className="transition-all duration-150"
              />
              {(i === 0 || i === weeks.length - 1 || i % 2 === 0) && (
                <text
                  x={cx}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-[#64748B] text-[10px] font-mono"
                >
                  {w.week.replace('2026-', '')}
                </text>
              )}
              <rect
                x={cx - plotW / Math.max(2, weeks.length * 2)}
                y={padT}
                width={plotW / Math.max(1, weeks.length)}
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
        <div className="mt-3 px-4 py-2.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] flex flex-wrap items-center justify-between gap-4 text-xs font-mono animate-fade-up">
          <span className="text-[#0B192C] font-bold">{weeks[hoverIdx].week}</span>
          <span className="text-[#164B91] font-semibold">
            Target: {weeks[hoverIdx].target_count} cases ({weeks[hoverIdx].target_rate_per_1k}{' '}
            {hasDenominator ? '/1k' : 'raw'})
          </span>
          <span className="text-[#0284C7]">
            Baseline: {weeks[hoverIdx].baseline_rate_per_1k} /1k
          </span>
          <span className="text-[#475569]">
            Keyword-only hits: {weeks[hoverIdx].keyword_only_count}
          </span>
        </div>
      )}
    </div>
  );
};

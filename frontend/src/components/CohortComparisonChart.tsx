import React, { useEffect, useState } from 'react';
import { CohortComparisonRow } from '../types';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface CohortComparisonChartProps {
  cohorts: CohortComparisonRow[];
  hasDenominator: boolean;
  rateLift: number | null;
  fisherPValue: number | null;
}

export const CohortComparisonChart: React.FC<CohortComparisonChartProps> = ({
  cohorts,
  hasDenominator,
  rateLift,
  fisherPValue,
}) => {
  const [mode, setMode] = useState<'rate' | 'raw'>(hasDenominator ? 'rate' : 'raw');

  useEffect(() => {
    setMode(hasDenominator ? 'rate' : 'raw');
  }, [hasDenominator]);

  const maxRate = Math.max(...cohorts.map((c) => c.rate_per_1k ?? 0), 1);
  const maxRaw = Math.max(...cohorts.map((c) => c.complaint_count), 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#E2ECFA]">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#64748B]">
              Cohort Normalization Ledger
            </span>
            {hasDenominator ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#E0F2FE] text-[#0369A1] border border-[#7DD3FC]/40">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0EA5E9]" />
                Exposure-Adjusted · {rateLift ?? '--'}x lift · p={fisherPValue ?? '--'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#EFF6FF] text-[#164B91] border border-[#BFDBFE]">
                <AlertTriangle className="w-3.5 h-3.5 text-[#0EA5E9]" />
                Count-Based Only (Denominator Unavailable)
              </span>
            )}
          </div>
          <p className="text-xs text-[#475569] mt-1.5 max-w-xl">
            Toggle between <strong className="text-[#0B192C]">rate per 1,000 vehicles</strong> and{' '}
            <strong className="text-[#0B192C]">raw case counts</strong> to expose high-volume model bias.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-[#EFF6FF] p-1 border border-[#DBEAFE] text-xs">
          <button
            onClick={() => setMode('rate')}
            disabled={!hasDenominator}
            className={`px-3.5 py-1.5 rounded-full font-semibold transition-all ${
              mode === 'rate'
                ? 'bg-[#164B91] text-white shadow-sm'
                : 'text-[#475569] hover:text-[#0B192C] disabled:opacity-40'
            }`}
          >
            Rate / 1,000 Units
          </button>
          <button
            onClick={() => setMode('raw')}
            className={`px-3.5 py-1.5 rounded-full font-semibold transition-all ${
              mode === 'raw'
                ? 'bg-[#0EA5E9] text-white shadow-sm'
                : 'text-[#475569] hover:text-[#0B192C]'
            }`}
          >
            Raw Counts
          </button>
        </div>
      </div>

      <div className="divide-y divide-[#EDF4FE]">
        {cohorts.map((c) => {
          const val = mode === 'rate' ? (c.rate_per_1k ?? 0) : c.complaint_count;
          const pct = mode === 'rate' ? (val / maxRate) * 100 : (val / maxRaw) * 100;

          return (
            <div key={c.cohort_id} className="py-4 first:pt-1 last:pb-1">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      c.is_target ? 'bg-[#0EA5E9]' : 'bg-[#CBD5E1]'
                    }`}
                  />
                  <span className="text-sm font-display font-bold text-[#0B192C]">
                    {c.label}
                  </span>
                  {c.is_target && (
                    <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded-full bg-[#E0ECFF] text-[#164B91] font-semibold">
                      Target Cohort
                    </span>
                  )}
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded-full bg-[#F1F6FD] text-[#475569]">
                    {c.component_batch}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                  <span className="text-[#64748B]">
                    Exposure:{' '}
                    <strong className="text-[#0B192C]">
                      {c.exposure_units ? c.exposure_units.toLocaleString() : 'Unavailable'}
                    </strong>
                  </span>
                  <span className="text-[#64748B]">
                    Repeat:{' '}
                    <strong className="text-[#0B192C]">{c.repeat_visit_pct}%</strong>
                  </span>
                  <span
                    className={`min-w-[78px] text-right font-bold ${
                      c.is_target ? 'text-[#164B91]' : 'text-[#475569]'
                    }`}
                  >
                    {mode === 'rate'
                      ? c.rate_per_1k !== null
                        ? `${c.rate_per_1k} / 1k`
                        : 'N/A'
                      : `${c.complaint_count} cases`}
                  </span>
                </div>
              </div>

              <div className="w-full h-3 bg-[#EFF6FF] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    c.is_target
                      ? 'bg-gradient-to-r from-[#164B91] via-[#2563EB] to-[#38BDF8]'
                      : 'bg-[#CBD5E1]'
                  }`}
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

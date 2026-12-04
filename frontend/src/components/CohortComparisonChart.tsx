import React, { useState } from 'react';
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

  const maxRate = Math.max(...cohorts.map((c) => c.rate_per_1k ?? 0), 1);
  const maxRaw = Math.max(...cohorts.map((c) => c.complaint_count), 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Cohort Normalization View
            </span>
            {hasDenominator ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" />
                Exposure-Adjusted ({rateLift ?? '--'}x lift · p={fisherPValue ?? '--'})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30">
                <AlertTriangle className="w-3 h-3" />
                Count-Based Observation (Denominator Missing)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Toggle between raw complaint counts and exposure-adjusted rates to spot high-volume model bias.
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-900 p-1 border border-slate-800 text-xs">
          <button
            onClick={() => setMode('rate')}
            disabled={!hasDenominator}
            className={`px-3 py-1.5 rounded-md font-medium transition ${
              mode === 'rate'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 disabled:opacity-40'
            }`}
          >
            Rate / 1,000 Units
          </button>
          <button
            onClick={() => setMode('raw')}
            className={`px-3 py-1.5 rounded-md font-medium transition ${
              mode === 'raw'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Raw Counts
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {cohorts.map((c) => {
          const val = mode === 'rate' ? (c.rate_per_1k ?? 0) : c.complaint_count;
          const pct = mode === 'rate' ? (val / maxRate) * 100 : (val / maxRaw) * 100;

          return (
            <div
              key={c.cohort_id}
              className={`p-3 rounded-xl border transition ${
                c.is_target
                  ? 'bg-cyan-950/20 border-cyan-500/40'
                  : 'bg-slate-900/50 border-slate-800/80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-100">{c.label}</span>
                  {c.is_target && (
                    <span className="px-1.5 py-0.5 text-[10px] font-mono uppercase rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      Target Cohort
                    </span>
                  )}
                  <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-400">
                    {c.component_batch}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="text-slate-400">
                    Exposure:{' '}
                    <strong className="text-slate-200">
                      {c.exposure_units ? c.exposure_units.toLocaleString() : 'Unavailable'}
                    </strong>
                  </span>
                  <span className="text-slate-400">
                    Repeat Visit: <strong className="text-slate-200">{c.repeat_visit_pct}%</strong>
                  </span>
                  <span className={c.is_target ? 'text-cyan-300 font-semibold' : 'text-slate-300'}>
                    {mode === 'rate'
                      ? c.rate_per_1k !== null
                        ? `${c.rate_per_1k} / 1k`
                        : 'N/A'
                      : `${c.complaint_count} cases`}
                  </span>
                </div>
              </div>

              <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    c.is_target
                      ? 'bg-gradient-to-r from-cyan-500 to-emerald-400'
                      : 'bg-slate-600'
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

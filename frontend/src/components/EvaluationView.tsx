import React from 'react';
import { EvaluationData } from '../types';
import { ShieldAlert, CheckCircle2, Scale, FileWarning } from 'lucide-react';

interface EvaluationViewProps {
  data: EvaluationData | null;
}

export const EvaluationView: React.FC<EvaluationViewProps> = ({ data }) => {
  if (!data) {
    return <div className="text-sm text-slate-400 py-12 text-center">Loading evaluation metrics...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#0D131F] via-[#10192B] to-[#0D131F] border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
            Section 06 · Validation & Governance
          </div>
          <h3 className="text-lg font-display font-semibold text-slate-100 mt-0.5">
            Evaluation Benchmark vs. Keyword / Raw-Count Baseline
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Proves why semantic symptom normalisation and exposure-adjusted cohort rates outperform naive keyword search and raw complaint counts—while maintaining strict data honesty.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-slate-400 text-[10px]">CORPUS SIZE</div>
            <div className="text-slate-100 font-bold text-sm">{data.total_records} records</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-slate-400 text-[10px]">CONTROLLED VOCAB</div>
            <div className="text-slate-100 font-bold text-sm">{data.vocabulary_size} symptom classes</div>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.metrics.map((m) => (
          <div
            key={m.metric}
            className="p-4 rounded-2xl bg-[#0D131F] border border-slate-800/90 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">{m.metric}</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              </div>
              <div className="text-2xl font-mono font-bold text-cyan-300 mt-2">{m.value}</div>
              <div className="text-xs font-mono text-slate-400 mt-1">
                Baseline: <span className="text-rose-300/90">{m.baseline}</span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400">
              {m.how_evaluated}
            </div>
          </div>
        ))}
      </div>

      {/* Limitations & Data Honesty Register */}
      <div className="p-5 rounded-2xl bg-[#0D131F] border border-amber-500/30 space-y-4">
        <div className="flex items-center gap-2.5">
          <Scale className="w-5 h-5 text-amber-400" />
          <div>
            <h4 className="text-sm font-display font-semibold text-slate-100">
              Data Honesty & Limitations Register
            </h4>
            <p className="text-xs text-slate-400">
              FleetSignal is an engineering decision-support layer—not an autonomous recall or warranty decision-maker.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.limitations_register.map((item) => (
            <div
              key={item.area}
              className="p-4 rounded-xl bg-[#070B12] border border-slate-800 space-y-2"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <FileWarning className="w-4 h-4 shrink-0" />
                {item.area}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{item.limitation}</p>
              <div className="pt-2 border-t border-slate-800/80 text-[11px] text-emerald-300/90">
                <span className="font-mono uppercase text-[10px] text-slate-500 block mb-0.5">
                  Control / Mitigation
                </span>
                {item.mitigation}
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5 text-xs text-slate-400">
          <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            Concept proposal for the Maruti Suzuki Innovation Challenge. Public-style complaints + clearly labelled synthetic metadata demonstrate workflow feasibility; OEM-specific defect discovery requires authorised manufacturer records.
          </span>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { EvaluationData } from '../types';
import { ShieldAlert, CheckCircle2, Scale, FileWarning } from 'lucide-react';

interface EvaluationViewProps {
  data: EvaluationData | null;
}

export const EvaluationView: React.FC<EvaluationViewProps> = ({ data }) => {
  if (!data) {
    return (
      <div className="text-sm text-[#64748B] py-16 text-center font-mono">
        Loading benchmark & governance metrics...
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fade-up">
      {/* Benchmark Header */}
      <div className="bg-white border border-[#DBEAFE] rounded-3xl p-6 sm:p-8 shadow-sm shadow-blue-900/5">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-6 border-b border-[#EDF4FE]">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#0284C7] font-semibold">
              Benchmark Validation & Governance
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#0B192C] mt-1">
              Why FleetSignal Beats Keyword & Raw-Count Alerts
            </h2>
            <p className="text-sm text-[#475569] mt-1.5 max-w-2xl">
              Side-by-side comparison proving multilingual semantic normalisation and exposure-adjusted cohort denominators catch defects earlier with far fewer false alarms.
            </p>
          </div>

          <div className="flex items-center gap-6 font-mono">
            <div>
              <div className="text-[10px] uppercase text-[#64748B]">Corpus Size</div>
              <div className="text-xl font-bold text-[#0B192C]">{data.total_records} records</div>
            </div>
            <div className="h-8 w-px bg-[#DBEAFE]" />
            <div>
              <div className="text-[10px] uppercase text-[#64748B]">Lexicon Classes</div>
              <div className="text-xl font-bold text-[#164B91]">{data.vocabulary_size} symptoms</div>
            </div>
          </div>
        </div>

        {/* Open Architectural Comparison Ledger */}
        <div className="divide-y divide-[#EDF4FE] mt-2">
          {data.metrics.map((m, idx) => (
            <div
              key={m.metric}
              className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
            >
              <div className="md:col-span-5 flex items-center gap-3">
                <span className="font-mono text-xs text-[#64748B]">0{idx + 1}</span>
                <div>
                  <div className="text-sm font-display font-bold text-[#0B192C] flex items-center gap-2">
                    {m.metric}
                    <CheckCircle2 className="w-4 h-4 text-[#0EA5E9]" />
                  </div>
                  <div className="text-xs text-[#64748B] mt-0.5">{m.how_evaluated}</div>
                </div>
              </div>

              <div className="md:col-span-3 flex items-baseline gap-3">
                <span className="text-2xl font-mono font-bold text-[#164B91]">
                  {m.value}
                </span>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#0369A1] bg-[#E0F2FE] px-2.5 py-0.5 rounded-full font-semibold">
                  FleetSignal
                </span>
              </div>

              <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-3">
                <span className="text-xs font-mono text-[#64748B]">Baseline:</span>
                <span className="text-xs font-mono font-semibold text-[#475569] bg-[#F1F5F9] px-3 py-1 rounded-full">
                  {m.baseline}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Limitations & Data Honesty Register */}
      <div className="bg-white border border-[#DBEAFE] rounded-3xl p-6 sm:p-8 shadow-sm shadow-blue-900/5 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EDF4FE]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E0ECFF] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5 text-[#164B91]" />
            </div>
            <div>
              <h3 className="text-lg font-display font-bold text-[#0B192C]">
                Data Honesty & Limitations Register
              </h3>
              <p className="text-xs text-[#475569]">
                FleetSignal is an engineering decision-support layer—never an autonomous recall or warranty decider.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] font-mono text-[11px] font-semibold">
            TRANSPARENCY BY DESIGN
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x divide-[#EDF4FE]">
          {data.limitations_register.map((item, i) => (
            <div key={item.area} className={i > 0 ? 'md:pl-6 space-y-3' : 'space-y-3'}>
              <div className="flex items-center gap-2 text-sm font-display font-bold text-[#0B192C]">
                <FileWarning className="w-4 h-4 text-[#0EA5E9] shrink-0" />
                {item.area}
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">{item.limitation}</p>
              <div className="pt-2 border-t border-[#EDF4FE]">
                <span className="font-mono uppercase text-[10px] tracking-wider text-[#0284C7] font-semibold block mb-1">
                  Architectural Safeguard
                </span>
                <p className="text-xs text-[#0B192C] font-medium leading-relaxed">
                  {item.mitigation}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-[#F4F9FF] border border-[#DBEAFE] flex items-center gap-3 text-xs text-[#475569]">
          <ShieldAlert className="w-4 h-4 text-[#164B91] shrink-0" />
          <span>
            Concept proposal for the <strong>Maruti Suzuki Innovation Challenge (Nurture — IIM Calcutta Innovation Park)</strong>. Public-style complaints + clearly labelled synthetic metadata prove workflow feasibility without misrepresenting proprietary OEM data.
          </span>
        </div>
      </div>
    </div>
  );
};

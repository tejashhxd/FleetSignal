import React, { useState } from 'react';
import { analyzeComplaintText } from '../api';
import { NlpAnalysisResult } from '../types';
import { Sparkles, ArrowRight, Database, CheckCircle2, Languages, ShieldCheck } from 'lucide-react';

interface LiveNormalizerProps {
  cohorts: { id: string; label: string; is_synthetic: boolean }[];
  onRecordIngested: () => void;
}

const PRESETS = [
  {
    label: 'Hinglish Infotainment Hang',
    text: 'Gaadi chalate time infotainment screen hang ho gayi aur reverse camera bhi black ho gaya, 15 second baad khud restart hua.',
    cohortId: 'COH-ALPHA-ZXIP-R24',
  },
  {
    label: 'Colloquial Highway Reboot',
    text: 'After 1 hour on highway with CarPlay maps running, center display went completely blank and rebooted twice.',
    cohortId: 'COH-ALPHA-ZXIP-R24',
  },
  {
    label: 'Hinglish AMT Traffic Jerk',
    text: 'Bumper to bumper traffic mein 1st se 2nd gear shift karte time gaadi bahut jhatka de rahi hai.',
    cohortId: 'COH-GAMMA-ZXI-C88',
  },
  {
    label: 'Reverse Camera Delay',
    text: 'Shifted to reverse gear for parking, rear camera showed no signal for 8 seconds.',
    cohortId: 'COH-BETA-VXI-R19',
  },
];

export const LiveNormalizer: React.FC<LiveNormalizerProps> = ({ cohorts, onRecordIngested }) => {
  const [text, setText] = useState(PRESETS[0].text);
  const [cohortId, setCohortId] = useState(PRESETS[0].cohortId);
  const [repeatVisit, setRepeatVisit] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NlpAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = async (ingest: boolean) => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await analyzeComplaintText({
        text,
        ingest,
        cohort_id: cohortId,
        repeat_visit: repeatVisit,
      });
      setResult(res);
      if (ingest) {
        onRecordIngested();
      }
    } catch (e: any) {
      setError(e.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Input Panel */}
      <div className="lg:col-span-5 space-y-4">
        <div className="p-5 rounded-2xl bg-[#0D131F] border border-slate-800/90 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-display font-semibold text-slate-100">
                Multilingual Symptom Normaliser
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Test how FleetSignal converts colloquial or Hinglish complaints into structured entities & matches clusters.
              </p>
            </div>
            <Sparkles className="w-5 h-5 text-cyan-400 shrink-0" />
          </div>

          <div>
            <div className="text-[11px] font-mono uppercase text-slate-400 mb-2">
              Quick Test Presets
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => {
                    setText(p.text);
                    setCohortId(p.cohortId);
                    setResult(null);
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/80 transition"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Raw Complaint / Dealer Job-Card Narrative
            </label>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter customer complaint in English or Hinglish..."
              className="w-full rounded-xl bg-[#070B12] border border-slate-700/90 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500/70"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Vehicle Cohort (for Ingestion)
              </label>
              <select
                value={cohortId}
                onChange={(e) => setCohortId(e.target.value)}
                className="w-full rounded-xl bg-[#070B12] border border-slate-700/90 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/70"
              >
                {cohorts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-1.5">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={repeatVisit}
                  onChange={(e) => setRepeatVisit(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                />
                Flag as Repeat Service Visit
              </label>
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={() => runAnalysis(false)}
              disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition disabled:opacity-50"
            >
              Analyze & Normalise
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => runAnalysis(true)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 font-semibold text-xs transition disabled:opacity-50"
            >
              <Database className="w-4 h-4" />
              Analyze & Ingest to Live DB
            </button>
          </div>
        </div>
      </div>

      {/* Output Panel */}
      <div className="lg:col-span-7">
        {!result ? (
          <div className="h-full min-h-[320px] rounded-2xl bg-[#0D131F]/60 border border-dashed border-slate-800 flex flex-col items-center justify-center p-8 text-center">
            <Languages className="w-10 h-10 text-slate-600 mb-3" />
            <div className="text-sm font-medium text-slate-300">
              Run the NLP Pipeline to inspect structured extraction
            </div>
            <p className="text-xs text-slate-500 max-w-md mt-1">
              FleetSignal combines a controlled automotive domain vocabulary with TF-IDF + character n-gram cosine similarity to group differently worded complaints without collapsing distinct technical faults.
            </p>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-[#0D131F] border border-slate-800/90 space-y-5">
            {result.ingested_record_id && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300">
                <span className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Ingested as <code className="font-mono">{result.ingested_record_id}</code> and linked to signal{' '}
                  <code className="font-mono font-bold">{result.linked_signal_id}</code>
                </span>
                <span className="font-mono text-[11px]">LIVE_USER_INPUT</span>
              </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="text-[11px] font-mono uppercase text-cyan-400">
                  Normalised Symptom Tag
                </div>
                <div className="text-lg font-mono font-bold text-slate-100 mt-0.5">
                  {result.normalised_symptom}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {result.symptom_label} · <span className="text-slate-300">{result.subsystem}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-[11px] font-mono text-slate-400">Detected Language</div>
                  <div className="text-xs font-mono font-semibold text-slate-200">{result.language}</div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-center">
                  <div className="text-[10px] font-mono text-cyan-300 uppercase">Confidence</div>
                  <div className="text-base font-mono font-bold text-cyan-200">
                    {Math.round(result.confidence * 100)}%
                  </div>
                </div>
              </div>
            </div>

            {/* Extracted Entities */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400 mb-1.5">
                  Operating Conditions
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.entities.conditions.map((c) => (
                    <span key={c} className="px-2 py-0.5 rounded text-[11px] bg-slate-800 text-slate-200">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400 mb-1.5">
                  Severity Assessment
                </div>
                <div className="text-xs font-medium text-amber-300">{result.entities.severity}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400 mb-1.5">
                  Keyword-Only Baseline
                </div>
                <div className="text-xs font-mono">
                  {result.entities.exact_keyword_hit ? (
                    <span className="text-emerald-300">Hit (exact phrase found)</span>
                  ) : (
                    <span className="text-rose-300">Missed (semantic match only)</span>
                  )}
                </div>
              </div>
            </div>

            {/* Matched Controlled Vocabulary Phrases */}
            <div>
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1.5">
                Controlled Vocabulary Triggers
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.matched_phrases.length > 0 ? (
                  result.matched_phrases.map((m) => (
                    <span
                      key={m}
                      className="px-2 py-0.5 rounded-md text-xs font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30"
                    >
                      "{m}"
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">Matched purely via TF-IDF semantic similarity</span>
                )}
              </div>
            </div>

            {/* Nearest Neighbour Cases */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase text-slate-400">
                  Top Semantically Similar Records in FleetSignal
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Traceable Cosine Similarity
                </span>
              </div>
              <div className="space-y-2">
                {result.nearest_records.slice(0, 3).map((nr) => (
                  <div
                    key={nr.record_id}
                    className="p-2.5 rounded-xl bg-[#070B12] border border-slate-800/80 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                        <span className="text-cyan-300">{nr.record_id}</span>
                        <span>·</span>
                        <span>{nr.normalised_symptom}</span>
                      </div>
                      <p className="text-xs text-slate-200 mt-1">{nr.raw_text}</p>
                    </div>
                    <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-xs text-emerald-300 shrink-0">
                      {(nr.similarity * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

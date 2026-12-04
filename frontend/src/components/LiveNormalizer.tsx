import React, { useState } from 'react';
import { analyzeComplaintText } from '../api';
import { NlpAnalysisResult } from '../types';
import {
  Sparkles,
  ArrowRight,
  Database,
  CheckCircle2,
  Languages,
  ShieldCheck,
  Wand2,
} from 'lucide-react';

interface LiveNormalizerProps {
  cohorts: { id: string; label: string; is_synthetic: boolean }[];
  onRecordIngested: () => void;
}

const PRESETS = [
  {
    label: 'Hinglish Infotainment Hang',
    tag: 'hi-en',
    text: 'Gaadi chalate time infotainment screen hang ho gayi aur reverse camera bhi black ho gaya, 15 second baad khud restart hua.',
    cohortId: 'COH-ALPHA-ZXIP-R24',
  },
  {
    label: 'Colloquial Highway Reboot',
    tag: 'en',
    text: 'After 1 hour on highway with CarPlay maps running, center display went completely blank and rebooted twice.',
    cohortId: 'COH-ALPHA-ZXIP-R24',
  },
  {
    label: 'Hinglish AMT Traffic Jerk',
    tag: 'hi-en',
    text: 'Bumper to bumper traffic mein 1st se 2nd gear shift karte time gaadi bahut jhatka de rahi hai.',
    cohortId: 'COH-GAMMA-ZXI-C88',
  },
  {
    label: 'Reverse Camera Delay',
    tag: 'en',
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
    <div className="bg-white border border-[#DBEAFE] rounded-3xl overflow-hidden shadow-sm shadow-blue-900/5 animate-fade-up">
      {/* Studio Top Bar */}
      <div className="px-6 sm:px-8 py-6 border-b border-[#E2ECFA] bg-gradient-to-r from-[#F0F7FF] via-white to-[#E6F2FF] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#0284C7] font-semibold">
            <Wand2 className="w-3.5 h-3.5" />
            Live Multilingual NLP Sandbox
          </div>
          <h2 className="text-2xl font-display font-bold text-[#0B192C] mt-1">
            Colloquial & Hinglish Symptom Normaliser
          </h2>
          <p className="text-sm text-[#475569] mt-0.5 max-w-2xl">
            See how unstructured dealer job-card narratives in Hinglish or English convert into structured automotive defect tags.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#BFDBFE] text-xs font-mono text-[#164B91] font-semibold">
          <Languages className="w-4 h-4 text-[#0EA5E9]" />
          TF-IDF + Char N-Gram + Lexicon
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E2ECFA]">
        {/* Left Studio: Input */}
        <div className="lg:col-span-5 p-6 sm:p-8 space-y-5">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#64748B] mb-2.5">
              Quick Test Field Narratives
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => {
                const selected = text === p.text;
                return (
                  <button
                    key={p.label}
                    onClick={() => {
                      setText(p.text);
                      setCohortId(p.cohortId);
                      setResult(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      selected
                        ? 'bg-[#164B91] text-white border-[#164B91] shadow-sm'
                        : 'bg-[#F4F9FF] hover:bg-[#E0ECFF] text-[#0B192C] border-[#DBEAFE]'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-semibold ${
                        selected ? 'bg-white text-[#164B91]' : 'bg-white text-[#0284C7]'
                      }`}
                    >
                      {p.tag}
                    </span>
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B192C] mb-2">
              Raw Customer / Dealer Job-Card Text
            </label>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter customer complaint in English or Hinglish..."
              className="w-full rounded-2xl bg-[#F8FBFF] border border-[#DBEAFE] px-4 py-3 text-sm text-[#0B192C] placeholder:text-[#64748B] focus:outline-none focus:border-[#0EA5E9] focus:bg-white transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B192C] mb-1.5">
                Target Vehicle Cohort
              </label>
              <select
                value={cohortId}
                onChange={(e) => setCohortId(e.target.value)}
                className="w-full rounded-xl bg-[#F8FBFF] border border-[#DBEAFE] px-3 py-2.5 text-xs text-[#0B192C] focus:outline-none focus:border-[#0EA5E9]"
              >
                {cohorts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#0B192C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={repeatVisit}
                  onChange={(e) => setRepeatVisit(e.target.checked)}
                  className="w-4 h-4 rounded border-[#93C5FD] text-[#164B91] focus:ring-[#0EA5E9]"
                />
                Flag as Repeat Service Visit
              </label>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#93C5FD] text-xs text-[#164B91]">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => runAnalysis(false)}
              disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#164B91] hover:bg-[#1E40AF] text-white font-semibold text-xs transition-all shadow-sm hover:shadow disabled:opacity-50"
            >
              {loading ? 'Normalising...' : 'Analyze & Normalise'}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => runAnalysis(true)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-semibold text-xs transition-all shadow-sm disabled:opacity-50"
            >
              <Database className="w-4 h-4" />
              Ingest to Live Corpus
            </button>
          </div>
        </div>

        {/* Right Studio: Extraction Output */}
        <div className="lg:col-span-7 p-6 sm:p-8 bg-white">
          {!result ? (
            <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center px-6">
              <div className="w-14 h-14 rounded-full bg-[#E0F2FE] flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-[#0284C7]" />
              </div>
              <h3 className="text-lg font-display font-bold text-[#0B192C]">
                Run the pipeline to inspect semantic extraction
              </h3>
              <p className="text-xs text-[#475569] max-w-md mt-2 leading-relaxed">
                Click <strong>Analyze & Normalise</strong> to watch Hinglish complaints like{' '}
                <span className="font-mono text-[#164B91] font-semibold">"screen hang ho gayi"</span> or{' '}
                <span className="font-mono text-[#164B91] font-semibold">"jhatka"</span> map to canonical automotive defect classes.
              </p>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-up">
              {result.ingested_record_id && (
                <div className="px-4 py-3 rounded-2xl bg-[#E0F2FE] border border-[#7DD3FC] flex flex-wrap items-center justify-between gap-2 text-xs text-[#0369A1]">
                  <span className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7]" />
                    Ingested as <code className="font-mono font-bold">{result.ingested_record_id}</code> → linked to{' '}
                    <code className="font-mono font-bold">{result.linked_signal_id}</code>
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider bg-white px-2.5 py-0.5 rounded-full font-semibold">
                    Live Corpus Updated
                  </span>
                </div>
              )}

              {/* Primary Classification Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EDF4FE]">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-widest text-[#0284C7] font-semibold">
                    Canonical Symptom Class
                  </div>
                  <div className="text-xl font-mono font-bold text-[#0B192C] mt-1">
                    {result.normalised_symptom}
                  </div>
                  <div className="text-xs text-[#475569] mt-1">
                    {result.symptom_label} · <span className="font-semibold text-[#164B91]">{result.subsystem}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[10px] font-mono uppercase text-[#64748B]">Language</div>
                    <div className="text-xs font-mono font-semibold text-[#0B192C] mt-0.5">
                      {result.language}
                    </div>
                  </div>
                  <div className="px-4 py-2 rounded-2xl bg-[#E0ECFF] text-center">
                    <div className="text-[10px] font-mono uppercase text-[#164B91] font-semibold">Match Conf</div>
                    <div className="text-xl font-mono font-bold text-[#0B192C]">
                      {Math.round(result.confidence * 100)}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Open Horizontal Ledger for Entities */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-5 border-b border-[#EDF4FE]">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] mb-1.5">
                    Operating Conditions
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.entities.conditions.map((c) => (
                      <span
                        key={c}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#EFF6FF] text-[#164B91]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] mb-1.5">
                    Severity Assessment
                  </div>
                  <div className="text-xs font-semibold text-[#0284C7]">
                    {result.entities.severity}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] mb-1.5">
                    Keyword-Only Baseline
                  </div>
                  <div className="text-xs font-mono font-semibold">
                    {result.entities.exact_keyword_hit ? (
                      <span className="text-[#059669]">Hit (exact phrase)</span>
                    ) : (
                      <span className="text-[#164B91]">Missed (caught via NLP)</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Matched Phrases */}
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#64748B] mb-2">
                  Controlled Vocabulary Triggers
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.matched_phrases.length > 0 ? (
                    result.matched_phrases.map((m) => (
                      <span
                        key={m}
                        className="px-2.5 py-1 rounded-full text-xs font-mono bg-[#E0F2FE] text-[#0369A1] font-medium"
                      >
                        "{m}"
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#64748B]">
                      Matched purely via TF-IDF char n-gram cosine similarity
                    </span>
                  )}
                </div>
              </div>

              {/* Nearest Neighbour Cases */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#64748B]">
                    Nearest Traceable Fleet Records
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0284C7]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Cosine Similarity
                  </span>
                </div>
                <div className="divide-y divide-[#EDF4FE] border-t border-[#EDF4FE]">
                  {result.nearest_records.slice(0, 3).map((nr) => (
                    <div
                      key={nr.record_id}
                      className="py-3 flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-mono text-[#64748B]">
                          <span className="text-[#164B91] font-semibold">{nr.record_id}</span>
                          <span>·</span>
                          <span>{nr.normalised_symptom}</span>
                        </div>
                        <p className="text-xs text-[#0B192C] mt-1 leading-relaxed">
                          "{nr.raw_text}"
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] font-mono text-xs font-bold text-[#0369A1] shrink-0">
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
    </div>
  );
};

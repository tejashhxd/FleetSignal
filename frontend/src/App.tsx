import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  FlaskConical,
  GitBranch,
  Layers,
  Radio,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  fetchEvaluation,
  fetchSignalBrief,
  fetchSignalDetail,
  fetchSignals,
  submitSignalFeedback,
} from './api';
import { CohortComparisonChart } from './components/CohortComparisonChart';
import { EvaluationView } from './components/EvaluationView';
import { LiveNormalizer } from './components/LiveNormalizer';
import { RelationshipGraph } from './components/RelationshipGraph';
import { Sparkline } from './components/Sparkline';
import { TemporalChart } from './components/TemporalChart';
import { EvaluationData, SignalDetail, SignalSummary } from './types';

type MainTab = 'workbench' | 'nlp_lab' | 'evaluation';
type DetailTab = 'evidence' | 'cohort_temporal' | 'explorer_graph' | 'triage';

const STATUS_STYLE: Record<string, string> = {
  'Needs Engineering Validation': 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  'Under Investigation': 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
  'Needs More Data': 'bg-slate-700/50 text-slate-300 border-slate-600',
  Confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  Rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
};

export function App() {
  const [mainTab, setMainTab] = useState<MainTab>('workbench');
  const [detailTab, setDetailTab] = useState<DetailTab>('evidence');

  const [signals, setSignals] = useState<SignalSummary[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [cohorts, setCohorts] = useState<{ id: string; label: string; is_synthetic: boolean }[]>([]);
  const [selectedId, setSelectedId] = useState<string>('SIG-001');
  const [detail, setDetail] = useState<SignalDetail | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationData | null>(null);

  const [recordFilter, setRecordFilter] = useState('');
  const [briefModal, setBriefModal] = useState<{ markdown: string; generated_at: string } | null>(null);

  // Feedback form state
  const [disposition, setDisposition] = useState('Under Investigation');
  const [reviewer, setReviewer] = useState('Quality Engineer (Demo)');
  const [note, setNote] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const loadAll = async (keepSelected = true) => {
    const res = await fetchSignals();
    setSignals(res.signals);
    setTotalRecords(res.total_records);
    setCohorts(res.cohorts);
    const targetId =
      keepSelected && res.signals.some((s) => s.id === selectedId)
        ? selectedId
        : res.signals[0]?.id;
    if (targetId) {
      setSelectedId(targetId);
      const d = await fetchSignalDetail(targetId);
      setDetail(d);
      setDisposition(d.status === 'Needs Engineering Validation' ? 'Under Investigation' : d.status);
      setNextStep(d.recommended_next_step);
    }
  };

  useEffect(() => {
    loadAll(true).catch(console.error);
    fetchEvaluation().then(setEvaluation).catch(console.error);
  }, []);

  const selectSignal = async (id: string) => {
    setSelectedId(id);
    const d = await fetchSignalDetail(id);
    setDetail(d);
    setDisposition(d.status === 'Needs Engineering Validation' ? 'Under Investigation' : d.status);
    setNextStep(d.recommended_next_step);
  };

  const handleExportBrief = async () => {
    if (!detail) return;
    const res = await fetchSignalBrief(detail.id);
    setBriefModal({ markdown: res.markdown, generated_at: res.generated_at });
  };

  const downloadBriefFile = () => {
    if (!briefModal || !detail) return;
    const blob = new Blob([briefModal.markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FleetSignal_Brief_${detail.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setSavingFeedback(true);
    try {
      const updated = await submitSignalFeedback(detail.id, {
        disposition,
        reviewer,
        note,
        next_step: nextStep,
      });
      setDetail(updated);
      setNote('');
      await loadAll(true);
      setFeedbackToast(`Saved disposition: ${disposition}`);
      setTimeout(() => setFeedbackToast(null), 3500);
    } finally {
      setSavingFeedback(false);
    }
  };

  const filteredRecords =
    detail?.records.filter(
      (r) =>
        !recordFilter.trim() ||
        r.raw_text.toLowerCase().includes(recordFilter.toLowerCase()) ||
        r.vehicle_key.toLowerCase().includes(recordFilter.toLowerCase()) ||
        r.cohort_label.toLowerCase().includes(recordFilter.toLowerCase())
    ) || [];

  const maxLift = Math.max(...signals.map((s) => s.rate_lift ?? 0), 0);
  const maxLead = Math.max(...signals.map((s) => s.lead_time_weeks ?? 0), 0);

  return (
    <div className="min-h-screen bg-[#070B12] bg-telemetry-grid text-slate-100 flex flex-col">
      {/* Top Telemetry Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#070B12]/90 border-b border-slate-800/90">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Radio className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-display font-bold tracking-tight text-white">
                  FleetSignal
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  Emerging Defect Intelligence
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Maruti Suzuki Innovation Challenge Prototype · Decision-Support Only (Not an official OEM product)
              </p>
            </div>
          </div>

          {/* Main Navigation */}
          <nav className="flex items-center gap-1.5 bg-[#0D131F] p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setMainTab('workbench')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
                mainTab === 'workbench'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Signals & Investigation
            </button>
            <button
              onClick={() => setMainTab('nlp_lab')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
                mainTab === 'nlp_lab'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Live Symptom Lab
            </button>
            <button
              onClick={() => setMainTab('evaluation')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
                mainTab === 'evaluation'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Evaluation & Governance
            </button>
          </nav>

          {/* Data Honesty Badge */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] font-mono text-amber-200">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>PUBLIC + LABELLED SYNTHETIC DATA</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {mainTab === 'nlp_lab' && (
          <LiveNormalizer
            cohorts={cohorts}
            onRecordIngested={() => {
              loadAll(true);
              fetchEvaluation().then(setEvaluation);
            }}
          />
        )}

        {mainTab === 'evaluation' && <EvaluationView data={evaluation} />}

        {mainTab === 'workbench' && (
          <>
            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-[#0D131F] border border-slate-800/90">
                <div className="text-[11px] font-mono uppercase text-slate-400">
                  Candidate Quality Signals
                </div>
                <div className="flex items-baseline justify-between mt-1.5">
                  <span className="text-2xl font-mono font-bold text-white">{signals.length}</span>
                  <span className="text-[11px] font-mono text-cyan-400">Exposure-aware</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#0D131F] border border-slate-800/90">
                <div className="text-[11px] font-mono uppercase text-slate-400">
                  Governed Records Linked
                </div>
                <div className="flex items-baseline justify-between mt-1.5">
                  <span className="text-2xl font-mono font-bold text-white">{totalRecords}</span>
                  <span className="text-[11px] font-mono text-emerald-400">Multilingual NLP</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#0D131F] border border-slate-800/90">
                <div className="text-[11px] font-mono uppercase text-slate-400">
                  Peak Cohort Rate Lift
                </div>
                <div className="flex items-baseline justify-between mt-1.5">
                  <span className="text-2xl font-mono font-bold text-cyan-300">
                    {maxLift ? `${maxLift}x` : '--'}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">vs matched baseline</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#0D131F] border border-slate-800/90">
                <div className="text-[11px] font-mono uppercase text-slate-400">
                  Early Detection Gain
                </div>
                <div className="flex items-baseline justify-between mt-1.5">
                  <span className="text-2xl font-mono font-bold text-emerald-300">
                    +{maxLead} wks
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">vs keyword baseline</span>
                </div>
              </div>
            </div>

            {/* Split Workbench: Left Queue + Right Investigation */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Emerging Signals Queue */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Emerging Signals Queue
                  </h2>
                  <span className="text-[11px] font-mono text-slate-500">Ranked by Evidence</span>
                </div>

                {signals.map((sig) => {
                  const active = sig.id === selectedId;
                  return (
                    <button
                      key={sig.id}
                      onClick={() => selectSignal(sig.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all ${
                        active
                          ? 'bg-[#121B2D] border-cyan-500/60 shadow-lg shadow-cyan-950/30'
                          : 'bg-[#0D131F] border-slate-800/90 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-bold text-cyan-300">{sig.id}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                            STATUS_STYLE[sig.status] || STATUS_STYLE['Needs More Data']
                          }`}
                        >
                          {sig.status}
                        </span>
                      </div>

                      <div className="text-sm font-display font-semibold text-slate-100 leading-snug">
                        {sig.title}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {sig.target_cohort.model} · {sig.target_cohort.variant} ·{' '}
                        <span className="font-mono text-slate-300">
                          {sig.target_cohort.software_revision}
                        </span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        <Sparkline
                          data={sig.sparkline}
                          color={sig.confidence_score >= 70 ? '#22D3EE' : '#F59E0B'}
                        />
                        <div className="text-right font-mono">
                          <div className="text-xs font-bold text-slate-100">
                            {sig.confidence_score}/100{' '}
                            <span className="text-[10px] text-slate-400 font-normal">conf</span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {sig.has_denominator
                              ? `${sig.target_rate_per_1k}/1k · ${sig.rate_lift}x lift`
                              : `${sig.target_record_count} cases (count-only)`}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right: Investigation Workbench */}
              <div className="lg:col-span-8">
                {detail && (
                  <div className="rounded-2xl bg-[#0D131F] border border-slate-800/90 overflow-hidden">
                    {/* Signal Header */}
                    <div className="p-5 border-b border-slate-800 bg-gradient-to-r from-[#0D131F] to-[#111A2C]">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                              {detail.id}
                            </span>
                            <span className="text-xs font-mono text-slate-400">
                              {detail.subsystem}
                            </span>
                            <span className="text-xs font-mono text-slate-500">·</span>
                            <span className="text-xs font-mono text-slate-400">
                              First seen {detail.first_seen_date}
                            </span>
                            {detail.is_synthetic_scenario && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30">
                                SYNTHETIC COHORT METADATA
                              </span>
                            )}
                          </div>
                          <h2 className="text-xl font-display font-bold text-white">
                            {detail.title}
                          </h2>
                          <p className="text-xs text-slate-300 mt-1">
                            Hypothesis: <span className="text-cyan-200">{detail.hypothesis_type}</span>
                          </p>
                        </div>

                        <button
                          onClick={handleExportBrief}
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition shrink-0"
                        >
                          <FileText className="w-4 h-4" />
                          Export Investigation Brief
                        </button>
                      </div>

                      {/* Workbench Sub-tabs */}
                      <div className="flex flex-wrap gap-1.5 mt-5">
                        {[
                          { id: 'evidence', label: 'Evidence & Hypotheses', icon: FlaskConical },
                          { id: 'cohort_temporal', label: 'Cohort & Temporal', icon: BarChart3 },
                          { id: 'explorer_graph', label: 'Symptom Explorer & Graph', icon: GitBranch },
                          { id: 'triage', label: 'Engineer Triage & Audit', icon: ClipboardCheck },
                        ].map((t) => {
                          const Icon = t.icon;
                          const active = detailTab === t.id;
                          return (
                            <button
                              key={t.id}
                              onClick={() => setDetailTab(t.id as DetailTab)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                active
                                  ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40'
                                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              {t.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Workbench Body */}
                    <div className="p-5 space-y-6">
                      {detailTab === 'evidence' && (
                        <>
                          {/* Bayesian Evidence Factors */}
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
                                Bayesian Evidence Scoring Breakdown
                              </h3>
                              <span className="text-xs font-mono text-cyan-300 font-bold">
                                Overall Confidence: {detail.evidence.confidence_score}/100 ({detail.evidence.confidence_band})
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {detail.evidence.factors.map((f) => (
                                <div
                                  key={f.name}
                                  className="p-3.5 rounded-xl bg-[#070B12] border border-slate-800"
                                >
                                  <div className="flex items-center justify-between text-xs mb-1.5">
                                    <span className="font-medium text-slate-200">{f.name}</span>
                                    <span className="font-mono text-cyan-300">
                                      {f.score}/100 <span className="text-slate-500">({f.weight})</span>
                                    </span>
                                  </div>
                                  <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden mb-2">
                                    <div
                                      className="h-full bg-cyan-400 rounded-full"
                                      style={{ width: `${Math.max(4, f.score)}%` }}
                                    />
                                  </div>
                                  <div className="text-[11px] text-slate-400">{f.detail}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Counter-Evidence & Data Gaps */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/25 space-y-2">
                              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                                <AlertTriangle className="w-4 h-4" />
                                Alternative Explanations & Counter-Evidence
                              </div>
                              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                                {detail.alternative_explanations.map((alt, i) => (
                                  <li key={i}>{alt}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
                              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                                <Layers className="w-4 h-4 text-cyan-400" />
                                Data Gaps & Missingness
                              </div>
                              <ul className="space-y-1.5 text-xs text-slate-400 list-disc pl-4">
                                {detail.data_gaps.map((g, i) => (
                                  <li key={i}>{g}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Recommended Next Step */}
                          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                            <div className="text-[11px] font-mono uppercase text-emerald-300 mb-1">
                              Recommended Next Verification Step (Human-in-the-Loop)
                            </div>
                            <p className="text-sm text-slate-100">{detail.recommended_next_step}</p>
                          </div>
                        </>
                      )}

                      {detailTab === 'cohort_temporal' && (
                        <div className="space-y-6">
                          <CohortComparisonChart
                            cohorts={detail.cohort_comparison.cohorts}
                            hasDenominator={detail.cohort_comparison.has_denominator}
                            rateLift={detail.cohort_comparison.rate_lift}
                            fisherPValue={detail.cohort_comparison.fisher_p_value}
                          />
                          <div className="pt-4 border-t border-slate-800">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
                              Weekly Symptom Rate & Change-Point Detection
                            </h4>
                            <TemporalChart
                              weeks={detail.temporal.weeks}
                              hasDenominator={detail.cohort_comparison.has_denominator}
                              changePointWeek={detail.temporal.change_point_week}
                            />
                          </div>
                        </div>
                      )}

                      {detailTab === 'explorer_graph' && (
                        <div className="space-y-6">
                          <RelationshipGraph
                            nodes={detail.relationship_graph.nodes}
                            edges={detail.relationship_graph.edges}
                          />

                          {/* Traceable Source Records */}
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                                Traceable Source Records ({filteredRecords.length})
                              </h4>
                              <div className="relative w-full sm:w-64">
                                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                                <input
                                  type="text"
                                  value={recordFilter}
                                  onChange={(e) => setRecordFilter(e.target.value)}
                                  placeholder="Filter text, vehicle key, cohort..."
                                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#070B12] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/60"
                                />
                              </div>
                            </div>

                            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                              {filteredRecords.map((rec) => (
                                <div
                                  key={rec.id}
                                  className="p-3.5 rounded-xl bg-[#070B12] border border-slate-800/90 space-y-2"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-cyan-300 font-semibold">{rec.id}</span>
                                      <span className="text-slate-500">·</span>
                                      <span className="text-slate-300">{rec.vehicle_key}</span>
                                      <span className="text-slate-500">·</span>
                                      <span className="text-slate-400">{rec.event_date}</span>
                                      <span
                                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                                          rec.is_synthetic
                                            ? 'bg-amber-500/10 text-amber-300 border border-amber-500/25'
                                            : 'bg-blue-500/10 text-blue-300 border border-blue-500/25'
                                        }`}
                                      >
                                        {rec.source_type}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-slate-400">{rec.language}</span>
                                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                                        sim {(rec.similarity_score * 100).toFixed(0)}%
                                      </span>
                                    </div>
                                  </div>

                                  <p className="text-xs text-slate-100 leading-relaxed">
                                    "{rec.raw_text}"
                                  </p>

                                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                                    <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-200">
                                      {rec.cohort_label}
                                    </span>
                                    {rec.extracted_entities.conditions.map((c) => (
                                      <span key={c} className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                                        {c}
                                      </span>
                                    ))}
                                    {rec.repeat_visit && (
                                      <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                                        Repeat Visit
                                      </span>
                                    )}
                                    {!rec.extracted_entities.exact_keyword_hit && (
                                      <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                                        Keyword Search Missed
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {detailTab === 'triage' && (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                          <form onSubmit={handleFeedbackSubmit} className="md:col-span-6 space-y-3.5">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                              Human-in-the-Loop Disposition
                            </h4>
                            <p className="text-xs text-slate-400">
                              Engineer decisions update signal status, adjust confidence scoring, and are recorded in the audit log.
                            </p>

                            <div>
                              <label className="block text-xs text-slate-300 mb-1">Disposition</label>
                              <select
                                value={disposition}
                                onChange={(e) => setDisposition(e.target.value)}
                                className="w-full rounded-xl bg-[#070B12] border border-slate-700 px-3 py-2 text-xs text-slate-100"
                              >
                                <option value="Under Investigation">Under Investigation</option>
                                <option value="Confirmed">Confirmed (Valid Quality Pattern)</option>
                                <option value="Needs More Data">Needs More Data</option>
                                <option value="Rejected">Rejected (False Positive / Confounded)</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs text-slate-300 mb-1">Assigned Reviewer</label>
                              <input
                                type="text"
                                value={reviewer}
                                onChange={(e) => setReviewer(e.target.value)}
                                className="w-full rounded-xl bg-[#070B12] border border-slate-700 px-3 py-2 text-xs text-slate-100"
                              />
                            </div>

                            <div>
                              <label className="block text-xs text-slate-300 mb-1">Engineering Note</label>
                              <textarea
                                rows={3}
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder="Document verification rationale or counter-evidence..."
                                className="w-full rounded-xl bg-[#070B12] border border-slate-700 px-3 py-2 text-xs text-slate-100"
                              />
                            </div>

                            <div>
                              <label className="block text-xs text-slate-300 mb-1">Next Verification Step</label>
                              <input
                                type="text"
                                value={nextStep}
                                onChange={(e) => setNextStep(e.target.value)}
                                className="w-full rounded-xl bg-[#070B12] border border-slate-700 px-3 py-2 text-xs text-slate-100"
                              />
                            </div>

                            {feedbackToast && (
                              <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4" />
                                {feedbackToast}
                              </div>
                            )}

                            <button
                              type="submit"
                              disabled={savingFeedback}
                              className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition disabled:opacity-50"
                            >
                              {savingFeedback ? 'Saving...' : 'Record Engineering Decision'}
                            </button>
                          </form>

                          <div className="md:col-span-6 space-y-3">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                              Decision & Audit History
                            </h4>
                            {detail.decisions.length === 0 ? (
                              <div className="p-6 rounded-xl bg-[#070B12] border border-slate-800 text-xs text-slate-500 text-center">
                                No engineer dispositions recorded yet for this signal.
                              </div>
                            ) : (
                              <div className="space-y-2.5">
                                {detail.decisions.map((d) => (
                                  <div
                                    key={d.id}
                                    className="p-3.5 rounded-xl bg-[#070B12] border border-slate-800 space-y-1.5"
                                  >
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-semibold text-cyan-300">{d.disposition}</span>
                                      <span className="font-mono text-[10px] text-slate-500">{d.created_at}</span>
                                    </div>
                                    <div className="text-xs text-slate-200">{d.note}</div>
                                    <div className="text-[11px] font-mono text-slate-400">
                                      Reviewer: {d.reviewer}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Brief Export Modal */}
      {briefModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-3xl w-full rounded-2xl bg-[#0D131F] border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-display font-bold text-white">
                  Engineering Investigation Brief — {detail?.id}
                </h3>
                <p className="text-[11px] font-mono text-slate-400">
                  Generated {briefModal.generated_at}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={downloadBriefFile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .MD
                </button>
                <button
                  onClick={() => setBriefModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <pre className="p-5 overflow-y-auto text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed bg-[#070B12]">
              {briefModal.markdown}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

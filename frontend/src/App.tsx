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
  ArrowUpRight,
  Cpu,
} from 'lucide-react';
import {
  fetchEvaluation,
  fetchSignalBrief,
  fetchSignalDetail,
  fetchSignals,
  getEngineMode,
  submitSignalFeedback,
} from './api';
import { CohortComparisonChart } from './components/CohortComparisonChart';
import { CarCursorTrack } from './components/CarCursorTrack';
import { ConfidenceGauge } from './components/ConfidenceGauge';
import { DesignerFooter } from './components/DesignerFooter';
import { EvaluationView } from './components/EvaluationView';
import { LiveNormalizer } from './components/LiveNormalizer';
import { RelationshipGraph } from './components/RelationshipGraph';
import { Sparkline } from './components/Sparkline';
import { TemporalChart } from './components/TemporalChart';
import { EvaluationData, SignalDetail, SignalSummary } from './types';

type MainTab = 'workbench' | 'nlp_lab' | 'evaluation';
type DetailTab = 'evidence' | 'cohort_temporal' | 'explorer_graph' | 'triage';

const STATUS_STYLE: Record<string, { pill: string; dot: string }> = {
  'Needs Engineering Validation': {
    pill: 'bg-[#E0F2FE] text-[#0369A1] border-[#7DD3FC]/50',
    dot: 'bg-[#0EA5E9]',
  },
  'Under Investigation': {
    pill: 'bg-[#E0ECFF] text-[#164B91] border-[#93C5FD]/60',
    dot: 'bg-[#164B91]',
  },
  'Needs More Data': {
    pill: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
    dot: 'bg-[#64748B]',
  },
  Confirmed: {
    pill: 'bg-[#ECFDF5] text-[#047857] border-[#6EE7B7]',
    dot: 'bg-[#10B981]',
  },
  Rejected: {
    pill: 'bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1]',
    dot: 'bg-[#94A3B8]',
  },
};

const HERO_WORDS = ['Spot', 'fleet', 'defects'];

export function App() {
  const [mainTab, setMainTab] = useState<MainTab>('workbench');
  const [detailTab, setDetailTab] = useState<DetailTab>('evidence');

  const [signals, setSignals] = useState<SignalSummary[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [cohorts, setCohorts] = useState<{ id: string; label: string; is_synthetic: boolean }[]>([]);
  const [selectedId, setSelectedId] = useState<string>('SIG-001');
  const [detail, setDetail] = useState<SignalDetail | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationData | null>(null);
  const [engineMode, setEngineMode] = useState<'live-api' | 'interactive-sim'>('live-api');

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
    setEngineMode(getEngineMode());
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
      setFeedbackToast(`Disposition saved: ${disposition}`);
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
    <div className="relative min-h-screen bg-maruti-canvas bg-ice-grid text-[#0B192C] flex flex-col">
      {/* Subtle Fixed CAD Automotive Wireframe Background (animated drift) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <img
          src="/images/blueprint-bg.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-40 mix-blend-multiply animate-blueprint-drift"
        />
      </div>

      {/* Top Crisp White & Sky-Blue Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/90 border-b border-[#DBEAFE]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* Brand Identity */}
          <div className="flex items-center gap-3.5">
            <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#164B91] to-[#0EA5E9] flex items-center justify-center shadow-sm shadow-blue-500/20">
              <Radio className="w-5 h-5 text-white" />
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#38BDF8] border-2 border-white" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-xl font-display font-extrabold tracking-tight text-[#0B192C]">
                  Fleet<span className="text-[#164B91]">Signal</span>
                </span>
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-[#E0F2FE] text-[#0369A1] font-semibold">
                  Emerging Defect Intelligence
                </span>
              </div>
              <p className="text-[11px] text-[#64748B]">
                Maruti Suzuki Innovation Challenge · Decision-Support Prototype
              </p>
            </div>
          </div>

          {/* Sleek Pill Navigation */}
          <nav className="flex items-center gap-1 bg-[#EFF6FF] p-1 rounded-full border border-[#DBEAFE]">
            <button
              onClick={() => setMainTab('workbench')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                mainTab === 'workbench'
                  ? 'bg-[#164B91] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#164B91]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Signals & Investigation
            </button>
            <button
              onClick={() => setMainTab('nlp_lab')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                mainTab === 'nlp_lab'
                  ? 'bg-[#164B91] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#164B91]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Live Symptom Lab
            </button>
            <button
              onClick={() => setMainTab('evaluation')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                mainTab === 'evaluation'
                  ? 'bg-[#164B91] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#164B91]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Evaluation & Governance
            </button>
          </nav>

          {/* Transparency & Engine Mode Indicator */}
          <div className="hidden xl:flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-mono text-[#164B91] font-semibold">
              <ShieldAlert className="w-3.5 h-3.5 text-[#0EA5E9]" />
              PUBLIC + SYNTHETIC DATA
            </span>
            <span
              title={
                engineMode === 'live-api'
                  ? 'Connected to Python Flask API'
                  : 'Running interactive browser simulation'
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#DBEAFE] text-[10px] font-mono text-[#475569]"
            >
              <span className="w-2 h-2 rounded-full bg-[#0EA5E9] animate-pulse" />
              {engineMode === 'live-api' ? 'FLASK API' : 'INTERACTIVE ENGINE'}
            </span>
          </div>
        </div>
      </header>

      {/* Steerable Car Cursor + Scroll-Linked Highway Track */}
      <CarCursorTrack />

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-8 pt-6 pb-6 space-y-8">
        {/* Maruti-Inspired Automotive Showcase Hero + Open Telemetry Ledger */}
        {mainTab === 'workbench' && (
          <section className="space-y-6 animate-fade-up">
            {/* Hero Showcase Banner with Studio Automotive Imagery & Floating Telemetry Pins */}
            <div className="relative rounded-3xl overflow-hidden bg-white border border-[#DBEAFE] shadow-sm shadow-blue-900/5 min-h-[270px] sm:min-h-[300px] flex items-center">
              {/* Studio Vehicle Photography on Right (animated cruise + aerodynamic lines) */}
              <img
                src="/images/hero-fleet-studio.jpg"
                alt="Connected compact SUV and hatchback in bright light-blue diagnostic studio"
                className="absolute inset-0 w-full h-full object-cover object-right animate-car-cruise"
              />
              {/* Animated Aerodynamic Airflow & Road Motion Lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 320"
                className="pointer-events-none absolute inset-0 w-full h-full"
                preserveAspectRatio="none"
              >
                <path
                  d="M 480 190 C 680 120, 860 95, 1180 125"
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className="animate-wind-sweep"
                />
                <path
                  d="M 540 230 C 740 165, 920 140, 1190 165"
                  fill="none"
                  stroke="#164B91"
                  strokeOpacity="0.65"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  className="animate-wind-sweep"
                  style={{ animationDelay: '-1.4s' }}
                />
                <path
                  d="M 600 275 L 1180 275"
                  fill="none"
                  stroke="#38BDF8"
                  strokeOpacity="0.7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="animate-wind-sweep"
                  style={{ animationDelay: '-0.8s' }}
                />
              </svg>
              {/* Silky White-to-Transparent Gradient Fade for Crisp Text Contrast */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(95deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.94) 44%, rgba(240,247,255,0.45) 72%, rgba(224,242,254,0.10) 100%)',
                }}
              />

              {/* Animated Floating Vehicle Telemetry Pins over Right Side */}
              <div className="hidden lg:block absolute right-8 top-6 z-10 animate-float-pin">
                <div className="px-3.5 py-2 rounded-2xl bg-white/90 backdrop-blur-md border border-[#BFDBFE] shadow-md shadow-blue-900/10 flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0EA5E9] animate-ping" />
                  <div className="text-[11px] font-mono">
                    <div className="font-bold text-[#0B192C]">HMI Head Unit · Rev R2.4</div>
                    <div className="text-[#0284C7] font-semibold">13.8x Rate Lift Detected</div>
                  </div>
                </div>
              </div>

              <div
                className="hidden lg:block absolute right-52 bottom-6 z-10 animate-float-pin"
                style={{ animationDelay: '1.4s' }}
              >
                <div className="px-3.5 py-2 rounded-2xl bg-white/90 backdrop-blur-md border border-[#BFDBFE] shadow-md shadow-blue-900/10 flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-[#164B91]" />
                  <span className="text-[11px] font-mono font-semibold text-[#164B91]">
                    AGS Calibration · CAL-88B
                  </span>
                </div>
              </div>

              {/* Left Hero Copy & CTAs */}
              <div className="relative z-10 px-7 sm:px-10 py-8 max-w-2xl space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-mono uppercase tracking-[0.14em] text-[#164B91] font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#0EA5E9] animate-pulse" />
                  Maruti Suzuki Quality Intelligence
                </div>

                <h1 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight text-[#0B192C] leading-[1.06] flex flex-wrap items-baseline gap-x-3">
                  {HERO_WORDS.map((w, i) => (
                    <span key={w} className="inline-block overflow-hidden">
                      <span
                        className="inline-block animate-rise"
                        style={{ animationDelay: `${i * 75}ms` }}
                      >
                        {w}
                      </span>
                    </span>
                  ))}
                  <span className="inline-block overflow-hidden">
                    <span
                      className="inline-block bg-gradient-to-r from-[#164B91] to-[#0EA5E9] bg-clip-text text-transparent animate-rise"
                      style={{ animationDelay: '240ms' }}
                    >
                      weeks before recall noise.
                    </span>
                  </span>
                </h1>

                <p className="text-sm text-[#060E1B] font-medium max-w-xl leading-relaxed">
                  Multilingual Hinglish + English symptom normalisation paired with exposure-adjusted cohort rates—surfacing emerging software & batch patterns with human-in-the-loop governance.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={() => setMainTab('nlp_lab')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#164B91] hover:bg-[#0EA5E9] text-white text-xs font-semibold transition-all shadow-sm"
                  >
                    Test Hinglish Complaint
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setMainTab('evaluation')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#EFF6FF] text-[#164B91] border border-[#BFDBFE] text-xs font-semibold transition-all"
                  >
                    View Benchmark Proof
                  </button>
                </div>
              </div>
            </div>

            {/* Open Horizontal Telemetry Ledger Strip — Pure White & Light Blue */}
            <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#DBEAFE] divide-y lg:divide-y-0 lg:divide-x divide-[#DBEAFE] bg-white/85 backdrop-blur-sm rounded-2xl">
              <div className="py-4 px-5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#64748B]">
                    01 · Active Signals
                  </div>
                  <div className="text-3xl font-display font-extrabold text-[#0B192C] mt-1">
                    {signals.length}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[11px] font-mono font-semibold">
                  Exposure-aware
                </span>
              </div>

              <div className="py-4 px-5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#64748B]">
                    02 · Governed Records
                  </div>
                  <div className="text-3xl font-display font-extrabold text-[#0B192C] mt-1">
                    {totalRecords}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#E0ECFF] text-[#164B91] text-[11px] font-mono font-semibold">
                  Hinglish + EN
                </span>
              </div>

              <div className="py-4 px-5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#64748B]">
                    03 · Peak Cohort Lift
                  </div>
                  <div className="text-3xl font-display font-extrabold text-[#164B91] mt-1">
                    {maxLift ? `${maxLift}x` : '--'}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#64748B]">vs baseline</span>
              </div>

              <div className="py-4 px-5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#64748B]">
                    04 · Early Lead Time
                  </div>
                  <div className="text-3xl font-display font-extrabold text-[#0EA5E9] mt-1">
                    +{maxLead} wks
                  </div>
                </div>
                <span className="text-[11px] font-mono text-[#64748B]">vs keywords</span>
              </div>
            </div>
          </section>
        )}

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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Clean Light-Blue Dispatch Queue */}
            <aside className="lg:col-span-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#DBEAFE]">
                <h2 className="text-xs font-mono uppercase tracking-widest text-[#164B91] font-bold">
                  Candidate Signal Queue
                </h2>
                <span className="text-[11px] font-mono text-[#64748B]">
                  Ranked by Evidence
                </span>
              </div>

              <div className="divide-y divide-[#E2ECFA]">
                {signals.map((sig, idx) => {
                  const active = sig.id === selectedId;
                  const statusTone =
                    STATUS_STYLE[sig.status] || STATUS_STYLE['Needs More Data'];
                  const sparkColor =
                    sig.confidence_score >= 80
                      ? '#164B91'
                      : sig.confidence_score >= 60
                      ? '#0EA5E9'
                      : '#64748B';

                  return (
                    <button
                      key={sig.id}
                      onClick={() => selectSignal(sig.id)}
                      className={`group relative w-full text-left py-4 px-4 transition-all duration-200 ${
                        active
                          ? 'bg-white shadow-sm shadow-blue-900/5 rounded-2xl my-2 border border-[#BFDBFE]'
                          : 'hover:bg-white/80 rounded-xl'
                      }`}
                    >
                      {active && (
                        <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b from-[#164B91] to-[#0EA5E9]" />
                      )}

                      <div className="flex items-center justify-between gap-2 mb-2 pl-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-[#64748B]">
                            0{idx + 1}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#164B91]">
                            {sig.id}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${statusTone.pill}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusTone.dot}`} />
                          {sig.status}
                        </span>
                      </div>

                      <div className="pl-1">
                        <div className="text-[15px] font-display font-bold text-[#0B192C] leading-snug group-hover:text-[#164B91] transition-colors">
                          {sig.title}
                        </div>
                        <div className="text-xs text-[#475569] mt-1">
                          {sig.target_cohort.model} · {sig.target_cohort.variant} ·{' '}
                          <span className="font-mono font-semibold text-[#0B192C]">
                            {sig.target_cohort.software_revision}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3.5 pl-1 flex items-center justify-between gap-3">
                        <Sparkline data={sig.sparkline} color={sparkColor} />
                        <div className="text-right font-mono">
                          <div className="text-xs font-bold text-[#0B192C]">
                            {sig.confidence_score}/100{' '}
                            <span className="text-[10px] text-[#64748B] font-normal">conf</span>
                          </div>
                          <div className="text-[11px] text-[#475569]">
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
            </aside>

            {/* Right: Crisp White & Ice-Blue Investigation Studio */}
            <section className="lg:col-span-8">
              {detail && (
                <div
                  key={detail.id}
                  className="bg-white border border-[#DBEAFE] rounded-3xl shadow-sm shadow-blue-900/5 overflow-hidden animate-fade-up"
                >
                  {/* Sheet Header */}
                  <div className="px-6 sm:px-8 pt-6 pb-0 border-b border-[#E2ECFA] bg-gradient-to-r from-[#F4F9FF] via-white to-[#ECF4FF]">
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#164B91] text-white">
                            {detail.id}
                          </span>
                          <span className="text-xs font-mono font-semibold text-[#0284C7]">
                            {detail.subsystem}
                          </span>
                          <span className="text-[#CBD5E1]">·</span>
                          <span className="text-xs font-mono text-[#64748B]">
                            First seen {detail.first_seen_date}
                          </span>
                          {detail.is_synthetic_scenario && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#EFF6FF] text-[#164B91] border border-[#BFDBFE]">
                              SYNTHETIC COHORT
                            </span>
                          )}
                        </div>

                        <h2 className="text-2xl font-display font-extrabold text-[#0B192C] leading-tight">
                          {detail.title}
                        </h2>
                        <p className="text-xs text-[#475569]">
                          Working Hypothesis:{' '}
                          <span className="font-semibold text-[#0B192C]">
                            {detail.hypothesis_type}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 shrink-0">
                        <ConfidenceGauge
                          score={detail.evidence.confidence_score}
                          band={detail.evidence.confidence_band}
                        />
                        <button
                          onClick={handleExportBrief}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#164B91] hover:bg-[#0EA5E9] text-white font-semibold text-xs transition-all shadow-sm"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Export Brief
                        </button>
                      </div>
                    </div>

                    {/* Crisp Blue Underline Sub-tabs */}
                    <div className="flex flex-wrap gap-6 mt-6 -mb-px">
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
                            className={`inline-flex items-center gap-2 pb-3.5 text-xs font-semibold border-b-2 transition-all ${
                              active
                                ? 'border-[#164B91] text-[#164B91]'
                                : 'border-transparent text-[#64748B] hover:text-[#0B192C]'
                            }`}
                          >
                            <Icon
                              className={`w-3.5 h-3.5 ${
                                active ? 'text-[#0EA5E9]' : 'text-[#94A3B8]'
                              }`}
                            />
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sheet Body */}
                  <div className="p-6 sm:p-8 space-y-8">
                    {detailTab === 'evidence' && (
                      <>
                        {/* Bayesian Evidence Breakdown */}
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[11px] font-mono uppercase tracking-widest text-[#64748B]">
                              Bayesian Evidence Scoring Factors
                            </h3>
                            <span className="text-xs font-mono font-bold text-[#164B91]">
                              Weighted Score: {detail.evidence.confidence_score}/100
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                            {detail.evidence.factors.map((f, idx) => {
                              const barGradient =
                                idx === 0
                                  ? 'from-[#164B91] to-[#2563EB]'
                                  : idx === 1
                                  ? 'from-[#0284C7] to-[#38BDF8]'
                                  : idx === 2
                                  ? 'from-[#1D4ED8] to-[#60A5FA]'
                                  : 'from-[#0EA5E9] to-[#7DD3FC]';
                              return (
                                <div key={f.name} className="space-y-1.5">
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-display font-bold text-[#0B192C]">
                                      {f.name}
                                    </span>
                                    <span className="font-mono font-semibold text-[#164B91]">
                                      {f.score}
                                      <span className="text-[#64748B] font-normal">
                                        /100 ({f.weight})
                                      </span>
                                    </span>
                                  </div>
                                  <div className="w-full h-2 rounded-full bg-[#EFF6FF] overflow-hidden">
                                    <div
                                      className={`h-full rounded-full bg-gradient-to-r ${barGradient} transition-all duration-700`}
                                      style={{ width: `${Math.max(4, f.score)}%` }}
                                    />
                                  </div>
                                  <p className="text-[11px] text-[#475569] leading-relaxed">
                                    {f.detail}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Two-Column Counter-Evidence & Data Gaps */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#EDF4FE]">
                          <div className="space-y-2.5 border-l-2 border-[#0EA5E9] pl-4">
                            <div className="flex items-center gap-2 text-xs font-display font-bold text-[#0369A1]">
                              <AlertTriangle className="w-4 h-4 text-[#0EA5E9]" />
                              Alternative Explanations & Counter-Evidence
                            </div>
                            <ul className="space-y-1.5 text-xs text-[#475569] list-disc pl-4 leading-relaxed">
                              {detail.alternative_explanations.map((alt, i) => (
                                <li key={i}>{alt}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-2.5 border-l-2 border-[#164B91] pl-4">
                            <div className="flex items-center gap-2 text-xs font-display font-bold text-[#0B192C]">
                              <Layers className="w-4 h-4 text-[#164B91]" />
                              Data Gaps & Missingness
                            </div>
                            <ul className="space-y-1.5 text-xs text-[#475569] list-disc pl-4 leading-relaxed">
                              {detail.data_gaps.map((g, i) => (
                                <li key={i}>{g}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Recommended Next Verification Step */}
                        <div className="p-5 rounded-2xl bg-[#F0F7FF] border border-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <div className="text-[10px] font-mono uppercase tracking-widest text-[#164B91] font-bold mb-1">
                              Recommended Next Verification Step (Human-in-the-Loop)
                            </div>
                            <p className="text-sm font-medium text-[#0B192C] leading-relaxed">
                              {detail.recommended_next_step}
                            </p>
                          </div>
                          <button
                            onClick={() => setDetailTab('triage')}
                            className="px-4 py-2 rounded-full bg-[#164B91] hover:bg-[#0EA5E9] text-white text-xs font-semibold shrink-0 transition"
                          >
                            Log Disposition
                          </button>
                        </div>
                      </>
                    )}

                    {detailTab === 'cohort_temporal' && (
                      <div className="space-y-8">
                        <CohortComparisonChart
                          cohorts={detail.cohort_comparison.cohorts}
                          hasDenominator={detail.cohort_comparison.has_denominator}
                          rateLift={detail.cohort_comparison.rate_lift}
                          fisherPValue={detail.cohort_comparison.fisher_p_value}
                        />
                        <div className="pt-6 border-t border-[#EDF4FE]">
                          <h4 className="text-[11px] font-mono uppercase tracking-widest text-[#64748B] mb-4">
                            Weekly Symptom Trajectory & Change-Point Detection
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
                      <div className="space-y-8">
                        <RelationshipGraph
                          nodes={detail.relationship_graph.nodes}
                          edges={detail.relationship_graph.edges}
                        />

                        {/* Traceable Source Records */}
                        <div className="pt-6 border-t border-[#EDF4FE] space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <h4 className="text-[11px] font-mono uppercase tracking-widest text-[#64748B]">
                              Traceable Source Records ({filteredRecords.length})
                            </h4>
                            <div className="relative w-full sm:w-64">
                              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3.5 top-2.5" />
                              <input
                                type="text"
                                value={recordFilter}
                                onChange={(e) => setRecordFilter(e.target.value)}
                                placeholder="Filter text, vehicle key, cohort..."
                                className="w-full pl-9 pr-3 py-1.5 rounded-full bg-[#F8FBFF] border border-[#DBEAFE] text-xs text-[#0B192C] placeholder:text-[#64748B] focus:outline-none focus:border-[#0EA5E9]"
                              />
                            </div>
                          </div>

                          <div className="divide-y divide-[#EDF4FE] max-h-[420px] overflow-y-auto pr-1">
                            {filteredRecords.map((rec) => (
                              <div key={rec.id} className="py-4 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[#164B91] font-bold">{rec.id}</span>
                                    <span className="text-[#CBD5E1]">·</span>
                                    <span className="text-[#0B192C] font-medium">
                                      {rec.vehicle_key}
                                    </span>
                                    <span className="text-[#CBD5E1]">·</span>
                                    <span className="text-[#64748B]">{rec.event_date}</span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] ${
                                        rec.is_synthetic
                                          ? 'bg-[#EFF6FF] text-[#164B91]'
                                          : 'bg-[#E0F2FE] text-[#0369A1]'
                                      }`}
                                    >
                                      {rec.source_type}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[#64748B]">{rec.language}</span>
                                    <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1] font-bold">
                                      sim {(rec.similarity_score * 100).toFixed(0)}%
                                    </span>
                                  </div>
                                </div>

                                <p className="text-sm text-[#0B192C] leading-relaxed font-medium">
                                  "{rec.raw_text}"
                                </p>

                                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#164B91] font-semibold">
                                    {rec.cohort_label}
                                  </span>
                                  {rec.extracted_entities.conditions.map((c) => (
                                    <span
                                      key={c}
                                      className="px-2.5 py-0.5 rounded-full bg-[#F8FBFF] text-[#475569] border border-[#DBEAFE]"
                                    >
                                      {c}
                                    </span>
                                  ))}
                                  {rec.repeat_visit && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#E0ECFF] text-[#164B91] font-semibold">
                                      Repeat Visit
                                    </span>
                                  )}
                                  {!rec.extracted_entities.exact_keyword_hit && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1] font-semibold">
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
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                        <form onSubmit={handleFeedbackSubmit} className="md:col-span-6 space-y-4">
                          <div>
                            <h4 className="text-[11px] font-mono uppercase tracking-widest text-[#64748B]">
                              Human-in-the-Loop Disposition
                            </h4>
                            <p className="text-xs text-[#475569] mt-1">
                              Engineer decisions update signal status and write directly to the governance audit trail.
                            </p>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B192C] mb-1">
                              Disposition
                            </label>
                            <select
                              value={disposition}
                              onChange={(e) => setDisposition(e.target.value)}
                              className="w-full rounded-xl bg-[#F8FBFF] border border-[#DBEAFE] px-3 py-2.5 text-xs text-[#0B192C] focus:outline-none focus:border-[#0EA5E9]"
                            >
                              <option value="Under Investigation">Under Investigation</option>
                              <option value="Confirmed">Confirmed (Valid Quality Pattern)</option>
                              <option value="Needs More Data">Needs More Data</option>
                              <option value="Rejected">Rejected (False Positive / Confounded)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B192C] mb-1">
                              Assigned Reviewer
                            </label>
                            <input
                              type="text"
                              value={reviewer}
                              onChange={(e) => setReviewer(e.target.value)}
                              className="w-full rounded-xl bg-[#F8FBFF] border border-[#DBEAFE] px-3 py-2.5 text-xs text-[#0B192C] focus:outline-none focus:border-[#0EA5E9]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B192C] mb-1">
                              Engineering Note
                            </label>
                            <textarea
                              rows={3}
                              value={note}
                              onChange={(e) => setNote(e.target.value)}
                              placeholder="Document verification rationale or counter-evidence..."
                              className="w-full rounded-xl bg-[#F8FBFF] border border-[#DBEAFE] px-3 py-2.5 text-xs text-[#0B192C] focus:outline-none focus:border-[#0EA5E9]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#0B192C] mb-1">
                              Next Verification Step
                            </label>
                            <input
                              type="text"
                              value={nextStep}
                              onChange={(e) => setNextStep(e.target.value)}
                              className="w-full rounded-xl bg-[#F8FBFF] border border-[#DBEAFE] px-3 py-2.5 text-xs text-[#0B192C] focus:outline-none focus:border-[#0EA5E9]"
                            />
                          </div>

                          {feedbackToast && (
                            <div className="p-3 rounded-xl bg-[#E0F2FE] border border-[#7DD3FC] text-xs text-[#0369A1] flex items-center gap-2 font-semibold">
                              <CheckCircle2 className="w-4 h-4 text-[#0EA5E9]" />
                              {feedbackToast}
                            </div>
                          )}

                          <button
                            type="submit"
                            disabled={savingFeedback}
                            className="w-full py-2.5 rounded-full bg-[#164B91] hover:bg-[#0EA5E9] text-white font-semibold text-xs transition-all disabled:opacity-50"
                          >
                            {savingFeedback ? 'Recording...' : 'Record Engineering Decision'}
                          </button>
                        </form>

                        <div className="md:col-span-6 space-y-3 md:border-l md:border-[#EDF4FE] md:pl-8">
                          <h4 className="text-[11px] font-mono uppercase tracking-widest text-[#64748B]">
                            Decision & Audit History
                          </h4>
                          {detail.decisions.length === 0 ? (
                            <div className="py-10 text-xs text-[#64748B] text-center border-y border-dashed border-[#DBEAFE]">
                              No engineer dispositions recorded yet for this signal.
                            </div>
                          ) : (
                            <div className="divide-y divide-[#EDF4FE]">
                              {detail.decisions.map((d) => (
                                <div key={d.id} className="py-3.5 space-y-1">
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-semibold text-[#164B91]">
                                      {d.disposition}
                                    </span>
                                    <span className="font-mono text-[10px] text-[#64748B]">
                                      {d.created_at}
                                    </span>
                                  </div>
                                  <div className="text-xs text-[#0B192C]">{d.note}</div>
                                  <div className="text-[11px] font-mono text-[#64748B]">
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
            </section>
          </div>
        )}
      </main>

      {/* Sleek Light-Blue & White Designer Footer */}
      <DesignerFooter
        totalRecords={totalRecords}
        signalCount={signals.length}
        onNavigate={(tab) => setMainTab(tab)}
      />

      {/* Brief Export Modal */}
      {briefModal && (
        <div className="fixed inset-0 z-50 bg-[#0B192C]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-3xl w-full rounded-3xl bg-white border border-[#DBEAFE] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-fade-up">
            <div className="px-6 py-4 border-b border-[#E2ECFA] flex items-center justify-between bg-[#F4F9FF]">
              <div>
                <h3 className="text-sm font-display font-bold text-[#0B192C]">
                  Engineering Investigation Brief — {detail?.id}
                </h3>
                <p className="text-[11px] font-mono text-[#64748B]">
                  Generated {briefModal.generated_at}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={downloadBriefFile}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#164B91] hover:bg-[#0EA5E9] text-white font-semibold text-xs transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .MD
                </button>
                <button
                  onClick={() => setBriefModal(null)}
                  className="p-1.5 rounded-full text-[#64748B] hover:text-[#0B192C] hover:bg-[#E0ECFF] transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <pre className="p-6 overflow-y-auto text-xs font-mono text-[#0B192C] whitespace-pre-wrap leading-relaxed bg-white">
              {briefModal.markdown}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, RotateCcw, Sparkles } from 'lucide-react';

interface DesignerFooterProps {
  totalRecords: number;
  signalCount: number;
  onNavigate: (tab: 'workbench' | 'nlp_lab' | 'evaluation') => void;
}

const HEADLINE_WORDS = ['Precision', 'Quality', 'Telemetry', '—', 'Weeks', 'Earlier.'];
const WORDMARK_LETTERS = 'FleetSignal'.split('');

export const DesignerFooter: React.FC<DesignerFooterProps> = ({
  totalRecords,
  signalCount,
  onNavigate,
}) => {
  const footerRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [animCycle, setAnimCycle] = useState(0);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const replayAnimation = () => {
    setInView(false);
    requestAnimationFrame(() => {
      setAnimCycle((c) => c + 1);
      setInView(true);
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      ref={footerRef}
      className="relative mt-20 bg-gradient-to-b from-[#F4F9FF] via-[#EBF3FF] to-[#DFECFF] border-t border-[#CBE0FC] text-[#0B192C] overflow-hidden"
    >
      {/* Animated Sky-to-Arena Blue Spectrum Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#38BDF8] via-[#164B91] to-[#0EA5E9] animate-shimmer-bar" />

      {/* Subtle Automotive CAD Blueprint Watermark (animated drift) */}
      <img
        src="/images/blueprint-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-multiply animate-blueprint-drift"
      />

      <div className="relative max-w-[1440px] mx-auto px-5 sm:px-8 pt-14 pb-10">
        {/* Top 3-Column Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#C7DCFA]">
          {/* Col 1: Competition Story & Staggered Heading */}
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-[#BFDBFE] text-[11px] font-mono uppercase tracking-wider text-[#164B91] font-semibold shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#0EA5E9]" />
              Maruti Suzuki Innovation Challenge · Nurture IIM Calcutta
            </div>

            {/* Staggered Word-by-Word Kinetic Heading */}
            <h2
              key={`heading-${animCycle}`}
              className="text-3xl sm:text-4xl font-display font-bold tracking-tight leading-[1.12] flex flex-wrap gap-x-2.5 gap-y-1"
            >
              {HEADLINE_WORDS.map((word, idx) => {
                const isAccent = word === 'Weeks' || word === 'Earlier.';
                return (
                  <span key={`${word}-${idx}`} className="inline-block overflow-hidden py-0.5">
                    <span
                      className={`inline-block ${
                        isAccent
                          ? 'bg-gradient-to-r from-[#164B91] to-[#0EA5E9] bg-clip-text text-transparent'
                          : 'text-[#0B192C]'
                      } ${inView ? 'animate-letter-cascade' : 'opacity-0'}`}
                      style={{
                        animationDelay: `${idx * 95}ms`,
                      }}
                    >
                      {word}
                    </span>
                  </span>
                );
              })}
            </h2>

            <p className="text-sm text-[#475569] max-w-md leading-relaxed">
              Turning multilingual Hinglish & English service narratives into exposure-adjusted cohort signals—built around bright, human-governed automotive engineering.
            </p>
          </div>

          {/* Col 2: Quick Workspace Navigation */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#64748B]">
              Workbench Modules
            </div>
            <ul className="space-y-2.5 text-sm font-semibold">
              <li>
                <button
                  onClick={() => {
                    onNavigate('workbench');
                    scrollToTop();
                  }}
                  className="hover:text-[#164B91] transition-colors inline-flex items-center gap-2.5"
                >
                  <span className="w-2 h-2 rounded-full bg-[#164B91]" />
                  Signals & Investigation
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onNavigate('nlp_lab');
                    scrollToTop();
                  }}
                  className="hover:text-[#0EA5E9] transition-colors inline-flex items-center gap-2.5"
                >
                  <span className="w-2 h-2 rounded-full bg-[#0EA5E9]" />
                  Live Symptom Lab
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onNavigate('evaluation');
                    scrollToTop();
                  }}
                  className="hover:text-[#0284C7] transition-colors inline-flex items-center gap-2.5"
                >
                  <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
                  Evaluation & Governance
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Live Prototype Telemetry + Replay Control */}
          <div className="md:col-span-4 space-y-4">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#64748B]">
              Prototype Telemetry & Honesty
            </div>
            <div className="flex items-center gap-6 font-mono text-xs">
              <div>
                <div className="text-[#64748B] text-[10px]">SIGNALS TRACKED</div>
                <div className="text-lg font-bold text-[#0B192C]">{signalCount} active</div>
              </div>
              <div className="h-7 w-px bg-[#BFDBFE]" />
              <div>
                <div className="text-[#64748B] text-[10px]">CORPUS RECORDS</div>
                <div className="text-lg font-bold text-[#164B91]">{totalRecords} governed</div>
              </div>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              Uses public-style complaint narratives + clearly labelled synthetic cohort metadata. Decision-support prototype only.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={replayAnimation}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#164B91] hover:text-white text-[#164B91] border border-[#BFDBFE] text-xs font-semibold transition-all shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Replay Reveal
              </button>
              <button
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#164B91] hover:bg-[#0EA5E9] text-white text-xs font-semibold transition-all shadow-sm"
              >
                Back to Top
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Oversized Designer Kinetic Wordmark — Sequential Letter-by-Letter Reveal */}
        <div className="pt-10 pb-6 select-none">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-[#64748B] mb-2">
            <span>Emerging Defect Intelligence · Prototype v1.2</span>
            <span className="hidden sm:inline">Hover letters · Interactive Wordmark</span>
          </div>

          <div
            key={`wordmark-${animCycle}`}
            aria-label="FleetSignal"
            className="font-display font-extrabold tracking-[-0.04em] leading-[1.08] text-[clamp(3.3rem,12.2vw,10.5rem)] flex flex-wrap items-baseline"
          >
            {WORDMARK_LETTERS.map((char, i) => {
              const isSignalPart = i >= 5;
              return (
                <span key={`${char}-${i}`} className="inline-block overflow-hidden pt-1 pb-4">
                  <span
                    className={`designer-letter cursor-pointer ${
                      isSignalPart ? 'text-[#164B91]' : 'text-[#0B192C]'
                    } ${inView ? 'animate-letter-cascade' : 'opacity-0'}`}
                    style={{
                      animationDelay: `${260 + i * 52}ms`,
                    }}
                  >
                    {char}
                  </span>
                </span>
              );
            })}
            <span className="inline-block overflow-hidden ml-1.5">
              <span
                className={`inline-block w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-[#0EA5E9] ${
                  inView ? 'animate-letter-cascade' : 'opacity-0'
                }`}
                style={{ animationDelay: `${260 + WORDMARK_LETTERS.length * 52}ms` }}
              />
            </span>
          </div>
        </div>

        {/* Bottom Colophon */}
        <div className="pt-4 border-t border-[#C7DCFA] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[#64748B]">
          <span>FleetSignal · Built for Maruti Suzuki Innovation Challenge</span>
          <span>TF-IDF Multilingual NLP · Fisher Exact Exposure Lift · Human-in-the-Loop</span>
        </div>
      </div>
    </footer>
  );
};

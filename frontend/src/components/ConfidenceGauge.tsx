import React from 'react';

interface ConfidenceGaugeProps {
  score: number;
  band: 'High' | 'Moderate' | 'Low';
}

export const ConfidenceGauge: React.FC<ConfidenceGaugeProps> = ({ score, band }) => {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const palette =
    band === 'High'
      ? { stroke: '#164B91', text: 'text-[#164B91]', bg: 'bg-[#E0ECFF]' }
      : band === 'Moderate'
      ? { stroke: '#0EA5E9', text: 'text-[#0284C7]', bg: 'bg-[#E0F2FE]' }
      : { stroke: '#64748B', text: 'text-[#475569]', bg: 'bg-[#F1F5F9]' };

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative w-[78px] h-[78px] flex items-center justify-center shrink-0">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="#E2EFFF"
            strokeWidth="6.5"
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-lg font-bold text-[#0B192C] leading-none">
            {clamped}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-wider text-[#64748B] mt-0.5">
            /100
          </span>
        </div>
      </div>

      <div>
        <div className="text-[10px] font-mono uppercase tracking-widest text-[#64748B]">
          Bayesian Evidence
        </div>
        <div className={`inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${palette.bg} ${palette.text}`}>
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: palette.stroke }}
          />
          {band} Confidence
        </div>
      </div>
    </div>
  );
};

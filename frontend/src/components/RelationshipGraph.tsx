import React, { useState } from 'react';
import { GraphEdge, GraphNode } from '../types';
import { Cpu, Layers, ShieldAlert, Car, Wrench } from 'lucide-react';

interface RelationshipGraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export const RelationshipGraph: React.FC<RelationshipGraphProps> = ({ nodes, edges }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const vehicles = nodes.filter((n) => n.type === 'vehicle');
  const symptom = nodes.find((n) => n.type === 'symptom');
  const cohort = nodes.find((n) => n.type === 'cohort');
  const revision = nodes.find((n) => n.type === 'revision');
  const batch = nodes.find((n) => n.type === 'batch');

  return (
    <div className="py-2">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2ECFA] mb-6">
        <div>
          <h4 className="text-[11px] font-mono uppercase tracking-widest text-[#64748B]">
            Time-Aware Entity Lineage Schematic
          </h4>
          <p className="text-xs text-[#475569] mt-1">
            Traces pseudonymous vehicles through normalised symptoms into time-stamped software & hardware cohorts.
          </p>
        </div>
        <span className="px-3 py-1 text-[11px] font-mono rounded-full bg-[#EFF6FF] text-[#164B91] font-semibold">
          {nodes.length} entities · {edges.length} links
        </span>
      </div>

      {/* Connected Schematic Flow */}
      <div className="relative">
        <svg
          className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="none"
          viewBox="0 0 800 220"
        >
          <path
            d="M 185 110 C 235 110, 235 110, 275 110"
            fill="none"
            stroke="#0EA5E9"
            strokeOpacity="0.6"
            strokeWidth="2.2"
            className="animate-flow-dash"
          />
          <path
            d="M 415 110 C 455 110, 455 110, 495 110"
            fill="none"
            stroke="#164B91"
            strokeOpacity="0.55"
            strokeWidth="2.2"
            className="animate-flow-dash"
          />
          <path
            d="M 625 110 C 655 110, 655 64, 685 64"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity="0.65"
            strokeWidth="2"
            className="animate-flow-dash"
          />
          <path
            d="M 625 110 C 655 110, 655 156, 685 156"
            fill="none"
            stroke="#2563EB"
            strokeOpacity="0.5"
            strokeWidth="2"
            className="animate-flow-dash"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-4 gap-6 items-center">
          {/* Column 1: Sample Vehicles */}
          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] mb-1">
              01 · Pseudonymous Fleet
            </div>
            {vehicles.map((v) => {
              const active = hoveredId === v.id;
              return (
                <div
                  key={v.id}
                  onMouseEnter={() => setHoveredId(v.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`py-2 px-3 rounded-xl border transition-all flex items-center gap-2.5 cursor-default ${
                    active
                      ? 'bg-[#E0F2FE] border-[#0EA5E9]/60 translate-x-1'
                      : 'bg-[#F8FBFF] border-[#DBEAFE]'
                  }`}
                >
                  <Car className="w-3.5 h-3.5 text-[#164B91] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-mono font-semibold text-[#0B192C] truncate">
                      {v.label}
                    </div>
                    <div className="text-[10px] text-[#64748B] truncate">{v.meta}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Column 2: Normalised Symptom */}
          <div className="flex flex-col items-center">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] mb-2 self-start lg:self-center">
              02 · Normalised Symptom
            </div>
            {symptom && (
              <div className="w-full p-4 rounded-2xl bg-[#E0F2FE] border border-[#7DD3FC] text-center shadow-sm">
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center mx-auto mb-2 shadow-sm">
                  <ShieldAlert className="w-4 h-4 text-[#0284C7]" />
                </div>
                <div className="text-xs font-mono font-bold text-[#0B192C] break-all">
                  {symptom.label}
                </div>
                <div className="text-[11px] text-[#0369A1] font-medium mt-1">{symptom.meta}</div>
              </div>
            )}
          </div>

          {/* Column 3: Vehicle Cohort */}
          <div className="flex flex-col items-center">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] mb-2 self-start lg:self-center">
              03 · Affected Cohort
            </div>
            {cohort && (
              <div className="w-full p-4 rounded-2xl bg-[#E0ECFF] border border-[#93C5FD] text-center shadow-sm">
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center mx-auto mb-2 shadow-sm">
                  <Layers className="w-4 h-4 text-[#164B91]" />
                </div>
                <div className="text-xs font-display font-bold text-[#0B192C]">
                  {cohort.label}
                </div>
                <div className="text-[11px] font-mono text-[#164B91] mt-1">{cohort.meta}</div>
              </div>
            )}
          </div>

          {/* Column 4: Time-stamped Revision & Batch */}
          <div className="space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
              04 · Build & SW Applicability
            </div>
            {revision && (
              <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <Cpu className="w-4 h-4 text-[#0EA5E9]" />
                </div>
                <div>
                  <div className="text-xs font-mono font-bold text-[#0B192C]">
                    {revision.label}
                  </div>
                  <div className="text-[10px] text-[#0369A1] font-medium">{revision.meta}</div>
                </div>
              </div>
            )}
            {batch && (
              <div className="p-3.5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <Wrench className="w-4 h-4 text-[#164B91]" />
                </div>
                <div>
                  <div className="text-xs font-mono font-bold text-[#0B192C]">
                    {batch.label}
                  </div>
                  <div className="text-[10px] text-[#164B91] font-medium">{batch.meta}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

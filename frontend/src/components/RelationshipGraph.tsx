import React from 'react';
import { GraphEdge, GraphNode } from '../types';
import { Cpu, Layers, ShieldAlert, Car, Wrench } from 'lucide-react';

interface RelationshipGraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export const RelationshipGraph: React.FC<RelationshipGraphProps> = ({ nodes, edges }) => {
  const vehicles = nodes.filter((n) => n.type === 'vehicle');
  const symptom = nodes.find((n) => n.type === 'symptom');
  const cohort = nodes.find((n) => n.type === 'cohort');
  const revision = nodes.find((n) => n.type === 'revision');
  const batch = nodes.find((n) => n.type === 'batch');

  return (
    <div className="p-4 rounded-xl bg-[#090E18] border border-slate-800/90">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Time-Aware Entity Relationship Graph
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Links pseudonymous vehicles to normalised symptoms and time-stamped software/batch applicability.
          </p>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-300 border border-slate-700">
          {nodes.length} nodes · {edges.length} edges
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-center">
        {/* Column 1: Sample Vehicles */}
        <div className="space-y-2">
          <div className="text-[10px] font-mono uppercase text-slate-500 mb-1">
            Pseudonymous Vehicles (Sample)
          </div>
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center gap-2.5"
            >
              <Car className="w-4 h-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-mono text-slate-200 truncate">{v.label}</div>
                <div className="text-[10px] text-slate-500 truncate">{v.meta}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Column 2: Normalised Symptom */}
        <div className="flex flex-col items-center justify-center">
          <div className="text-[10px] font-mono uppercase text-slate-500 mb-2">
            Normalised Symptom
          </div>
          {symptom && (
            <div className="w-full p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-center">
              <ShieldAlert className="w-5 h-5 text-amber-400 mx-auto mb-1.5" />
              <div className="text-xs font-mono font-semibold text-amber-200 break-all">
                {symptom.label}
              </div>
              <div className="text-[11px] text-amber-300/70 mt-1">{symptom.meta}</div>
            </div>
          )}
        </div>

        {/* Column 3: Vehicle Cohort */}
        <div className="flex flex-col items-center justify-center">
          <div className="text-[10px] font-mono uppercase text-slate-500 mb-2">
            Affected Cohort
          </div>
          {cohort && (
            <div className="w-full p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/40 text-center">
              <Layers className="w-5 h-5 text-cyan-400 mx-auto mb-1.5" />
              <div className="text-xs font-semibold text-cyan-200">{cohort.label}</div>
              <div className="text-[11px] font-mono text-cyan-300/70 mt-1">{cohort.meta}</div>
            </div>
          )}
        </div>

        {/* Column 4: Time-stamped Revision & Batch */}
        <div className="space-y-3">
          <div className="text-[10px] font-mono uppercase text-slate-500">
            Time-Stamped Attributes
          </div>
          {revision && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5">
              <Cpu className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-mono font-semibold text-emerald-200">
                  {revision.label}
                </div>
                <div className="text-[10px] text-emerald-300/70">{revision.meta}</div>
              </div>
            </div>
          )}
          {batch && (
            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center gap-2.5">
              <Wrench className="w-4 h-4 text-indigo-400 shrink-0" />
              <div>
                <div className="text-xs font-mono font-semibold text-indigo-200">
                  {batch.label}
                </div>
                <div className="text-[10px] text-indigo-300/70">{batch.meta}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

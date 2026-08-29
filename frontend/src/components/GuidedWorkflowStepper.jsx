import React from 'react';
import { AlertCircle, ShieldAlert, Crosshair, Sparkles, TrendingDown, CheckCircle2, FileCheck } from 'lucide-react';

const WORKFLOW_STEPS = [
  { id: 1, label: '1. Detect Threat', desc: 'Alert Ingested', icon: AlertCircle },
  { id: 2, label: '2. Understand Risk', desc: 'Score Calculated', icon: ShieldAlert },
  { id: 3, label: '3. Blast Radius', desc: 'Paths Mapped', icon: Crosshair },
  { id: 4, label: '4. Recommendation', desc: 'Minimum Impact', icon: Sparkles },
  { id: 5, label: '5. Review Impact', desc: 'Disruption Checked', icon: TrendingDown },
  { id: 6, label: '6. Enforce Cut', desc: 'Boundary Applied', icon: CheckCircle2 },
  { id: 7, label: '7. Monitored', desc: 'Audit Logged', icon: FileCheck },
];

export default function GuidedWorkflowStepper({ currentStep = 1 }) {
  return (
    <div className="bg-[#090e1a] border border-slate-800 rounded-2xl p-4 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
          Incident Response Workflow
        </span>
        <span className="text-[10px] font-mono text-cyan-400">
          Step {currentStep} of 7 — {WORKFLOW_STEPS[currentStep - 1]?.label || 'Active'}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {WORKFLOW_STEPS.map((step) => {
          const Icon = step.icon;
          const isDone = currentStep > step.id;
          const isCurrent = currentStep === step.id;

          return (
            <div
              key={step.id}
              className={`p-2.5 rounded-xl border flex flex-col justify-between transition-all ${
                isCurrent
                  ? 'bg-cyan-950/40 border-cyan-500/60 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                  : isDone
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-300'
                  : 'bg-slate-950/50 border-slate-850 text-slate-500 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold font-mono ${isCurrent ? 'text-cyan-400' : (isDone ? 'text-emerald-400' : 'text-slate-500')}`}>
                  {step.id}
                </span>
                <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-cyan-400' : (isDone ? 'text-emerald-400' : 'text-slate-600')}`} />
              </div>
              <div className="mt-2">
                <p className={`text-[11px] font-semibold leading-tight ${isCurrent ? 'text-slate-100 font-bold' : (isDone ? 'text-slate-300' : 'text-slate-400')}`}>
                  {step.label.replace(/^\d+\.\s*/, '')}
                </p>
                <p className="text-[9px] text-slate-500 mt-0.5">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

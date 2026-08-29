import React, { useState } from 'react';
import { HelpCircle, CheckCircle, ShieldCheck, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import InfoTooltip from './InfoTooltip';

export default function ExplainabilityPanel({ explanation = [], sourceAsset }) {
  const [showFullLogs, setShowFullLogs] = useState(false);

  if (!explanation || explanation.length === 0) return null;

  return (
    <div className="bg-[#090e1a] border border-slate-800 rounded-2xl p-5 space-y-3.5 shadow-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <HelpCircle className="w-4 h-4 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center space-x-1.5">
            <span>Explainable Reasoning (Why ABRIX Chose This Strategy)</span>
            <InfoTooltip term="abrix_score" />
          </h2>
        </div>
        <span className="text-[10px] font-mono text-slate-400">Deterministic Audit Trail</span>
      </div>

      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 space-y-2.5">
        <div className="flex items-center space-x-2 text-xs font-semibold text-cyan-300 pb-1 border-b border-slate-850">
          <FileText className="w-3.5 h-3.5" />
          <span>Decision Logic & Justification for {sourceAsset || 'Patient Zero'}:</span>
        </div>

        <div className="space-y-2.5 text-xs text-slate-300">
          {explanation.map((item, idx) => (
            <div key={idx} className="flex items-start space-x-2.5">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-[10px] flex items-center justify-center font-bold">
                {idx + 1}
              </span>
              <p className="leading-relaxed text-slate-300 pt-0.5">{item}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

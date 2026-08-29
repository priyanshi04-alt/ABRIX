import React from 'react';
import { AlertTriangle, ShieldCheck, X, Check, ArrowRight } from 'lucide-react';

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  strategy,
  targetAsset,
  isExecuting
}) {
  if (!isOpen || !strategy) return null;

  const riskRed = strategy.risk_reduction_pct ?? strategy.blastRadiusContainedPercentage ?? 90;
  const disrupt = strategy.service_disruption_pct ?? (strategy.serviceDisruptionIndex ? Math.round(strategy.serviceDisruptionIndex * 100) : 12);
  const isolatedCount = strategy.isolated_assets?.length ?? strategy.isolatedNodeKeys?.length ?? 0;
  const severedCount = strategy.severed_dependencies?.length ?? strategy.severedEdgeKeys?.length ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b1324] border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          disabled={isExecuting}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors p-1"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">
              Confirm Containment Enforcement
            </h3>
            <p className="text-xs text-slate-400">
              Review expected impact before enforcing isolation boundary.
            </p>
          </div>
        </div>

        {/* Strategy Summary Card */}
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-400 font-mono uppercase">
              {strategy.strategy_type || strategy.strategyType}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-700/50 font-semibold">
              {strategy.recommended ? 'ABRIX Recommended' : 'Alternative Strategy'}
            </span>
          </div>

          <h4 className="text-sm font-semibold text-slate-200">
            {strategy.strategy_name || strategy.strategyName}
          </h4>

          <p className="text-xs text-slate-300 leading-relaxed">
            {strategy.rationale || strategy.description}
          </p>

          {/* Key Impact Stats */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 font-mono text-xs">
            <div className="p-2 bg-slate-950 rounded border border-slate-850">
              <span className="text-slate-400 text-[10px] block font-sans">Attack Contained</span>
              <span className="text-emerald-400 font-bold text-sm">{riskRed}%</span>
            </div>
            <div className="p-2 bg-slate-950 rounded border border-slate-850">
              <span className="text-slate-400 text-[10px] block font-sans">Service Disruption</span>
              <span className={`font-bold text-sm ${disrupt > 30 ? 'text-rose-400' : 'text-cyan-400'}`}>
                {disrupt}%
              </span>
            </div>
          </div>

          {/* Action Details */}
          <div className="text-[11px] text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-slate-850 space-y-1 font-sans">
            <div className="flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>Target Asset: <strong className="text-slate-100 font-mono">{targetAsset || 'Patient Zero'}</strong></span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>
                Actions: Quarantining <strong>{isolatedCount}</strong> server(s) and cutting <strong>{severedCount}</strong> network link(s).
              </span>
            </div>
          </div>
        </div>

        {/* Warning / Note */}
        <p className="text-[11px] text-slate-400 italic">
          * This action will be executed in the simulation layer and recorded in the audit trail. You can restore infrastructure at any time.
        </p>

        {/* Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            onClick={onClose}
            disabled={isExecuting}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-850 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isExecuting}
            className="flex items-center space-x-1.5 px-5 py-2 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{isExecuting ? 'Enforcing...' : 'Confirm & Enforce Boundary'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

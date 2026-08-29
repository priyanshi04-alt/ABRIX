import React from 'react';
import { Layers, ShieldCheck, Check, AlertTriangle, Zap, CheckCircle2, Cpu, ArrowRight } from 'lucide-react';
import InfoTooltip from './InfoTooltip';

export default function StrategyComparator({
  strategies = [],
  onOpenConfirmation,
  isExecuting,
  activeStrategyType,
  incidentId
}) {
  if (!strategies || strategies.length === 0) {
    return null;
  }

  return (
    <div className="bg-[#090e1a] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center space-x-1.5">
            <span>Adaptive Containment Strategy Comparator</span>
            <InfoTooltip term="containment_effectiveness" />
          </h2>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          Comparing 4 Containment Options Side-by-Side
        </span>
      </div>

      {/* 4 Strategy Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {strategies.map((strat) => {
          const isRecommended = strat.recommended;
          const isActive = activeStrategyType === (strat.strategy_type || strat.strategyType);

          const riskRed = strat.risk_reduction_pct ?? strat.blastRadiusContainedPercentage ?? 90;
          const disrupt = strat.service_disruption_pct ?? (strat.serviceDisruptionIndex ? Math.round(strat.serviceDisruptionIndex * 100) : 15);
          const score = strat.abrix_utility_score ?? strat.totalObjectiveLoss ?? 85;
          const isolatedCount = strat.isolated_assets?.length ?? strat.isolatedNodeKeys?.length ?? 0;
          const severedCount = strat.severed_dependencies?.length ?? strat.severedEdgeKeys?.length ?? 0;

          return (
            <div
              key={strat.strategy_type || strat.strategyType}
              className={`rounded-xl p-4 flex flex-col justify-between transition-all border ${
                isActive
                  ? 'bg-emerald-950/30 border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.2)] ring-1 ring-emerald-500/40'
                  : isRecommended
                  ? 'bg-slate-900/90 border-cyan-500/60 shadow-[0_0_25px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/40'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Header Tag / Badge */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {(strat.strategy_type || strat.strategyType).replace(/_/g, ' ')}
                  </span>
                  {isActive ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 shadow-[0_0_10px_rgba(16,185,129,0.4)]">
                      ACTIVE
                    </span>
                  ) : isRecommended ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.4)]">
                      RECOMMENDED
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                      ALTERNATIVE
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-xs font-bold text-slate-100 mb-1.5 leading-snug">
                  {strat.strategy_name || strat.strategyName}
                </h3>

                {/* Description */}
                <p className="text-[11px] text-slate-300 mb-3.5 line-clamp-3 leading-relaxed">
                  {strat.rationale || strat.description}
                </p>

                {/* Metrics Breakdown */}
                <div className="space-y-2.5 font-mono text-[11px]">
                  {/* Risk Reduction */}
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span className="flex items-center space-x-1 font-sans">
                        <span>Threat Contained:</span>
                        <InfoTooltip term="containment_effectiveness" />
                      </span>
                      <span className="text-emerald-400 font-bold">{riskRed}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400" style={{ width: `${riskRed}%` }} />
                    </div>
                  </div>

                  {/* Service Disruption */}
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span className="flex items-center space-x-1 font-sans">
                        <span>Service Disruption:</span>
                        <InfoTooltip term="service_disruption" />
                      </span>
                      <span className={`${disrupt > 40 ? 'text-rose-400' : 'text-cyan-400'} font-bold`}>
                        {disrupt}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${disrupt > 40 ? 'bg-rose-500' : 'bg-cyan-400'}`}
                        style={{ width: `${Math.min(disrupt, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* ABRIX Utility Score */}
                  <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-sans flex items-center space-x-1">
                      <span>Utility Score:</span>
                      <InfoTooltip term="abrix_score" />
                    </span>
                    <span className={`font-bold ${isRecommended ? 'text-cyan-300 text-sm' : 'text-slate-300'}`}>
                      {score}
                    </span>
                  </div>

                  {/* Cut Summary */}
                  <div className="text-[10px] text-slate-400 flex justify-between pt-0.5 font-sans">
                    <span>Workloads Isolated: <strong className="text-slate-200">{isolatedCount}</strong></span>
                    <span>Links Cut: <strong className="text-slate-200">{severedCount}</strong></span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-3 border-t border-slate-800">
                <button
                  onClick={() => onOpenConfirmation(strat)}
                  disabled={isExecuting}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                      : isRecommended
                      ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.3)] active:scale-95'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  {isActive ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Boundary Active</span>
                    </>
                  ) : (
                    <span>Review & Enforce</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

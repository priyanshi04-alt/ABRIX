import React from 'react';
import { HelpCircle, AlertOctagon, CheckCircle2, ShieldAlert, Cpu, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import InfoTooltip from './InfoTooltip';

export default function IncidentExecutiveSummary({
  incidentId,
  sourceAsset,
  incidentDescription,
  riskAssessment,
  blastRadius,
  recommendedStrategy,
  onApplyRecommendation,
  isExecuting,
  isApplied
}) {
  if (!riskAssessment && !blastRadius) return null;

  const riskScore = riskAssessment?.risk_score ?? 0;
  const riskLevel = riskAssessment?.risk_level ?? 'LOW';
  const assetId = sourceAsset?.id || sourceAsset?.nodeKey || riskAssessment?.asset_id || 'Unknown';
  const assetName = sourceAsset?.name ? `${sourceAsset.name} (${assetId})` : assetId;
  const critCount = blastRadius?.critical_assets?.length ?? 0;
  const reachableCount = blastRadius?.blast_radius_count ?? 0;
  const riskRed = recommendedStrategy?.risk_reduction_pct ?? 0;
  const disrupt = recommendedStrategy?.service_disruption_pct ?? 0;
  const isolatedCount = recommendedStrategy?.isolated_assets?.length ?? 0;
  const severedCount = recommendedStrategy?.severed_dependencies?.length ?? 0;

  const getRiskBadgeColor = (level) => {
    switch (level) {
      case 'CRITICAL': return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'HIGH': return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'MEDIUM': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40';
      default: return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    }
  };

  const whatHappenedText = incidentDescription || (
    riskLevel === 'CRITICAL'
      ? 'Critical threat detected attempting unauthorized lateral movement and database access.'
      : (riskLevel === 'HIGH'
      ? 'High-severity security alert detected on workload.'
      : 'Suspicious security anomaly detected on workload.')
  );

  return (
    <div className="bg-[#090e1a] border border-cyan-500/40 rounded-2xl p-5 shadow-[0_0_25px_rgba(6,182,212,0.15)] space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <span>Incident Executive Briefing</span>
              {incidentId && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                  {incidentId}
                </span>
              )}
            </h2>
            <p className="text-[11px] text-slate-400">
              Plain-English synthesis answering key incident response questions.
            </p>
          </div>
        </div>

        {/* Quick Action */}
        {recommendedStrategy && (
          <button
            onClick={() => onApplyRecommendation(recommendedStrategy)}
            disabled={isExecuting || isApplied}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isApplied
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)] active:scale-95'
            }`}
          >
            {isApplied ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Boundary Applied</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Enforce Recommended Boundary</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* The 7 Plain-English Questions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
        {/* Q1: What happened? */}
        <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-850 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            1. What happened?
          </span>
          <p className="text-slate-200 leading-relaxed font-semibold">
            {whatHappenedText}
          </p>
        </div>

        {/* Q2: Which asset is affected? */}
        <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-850 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            2. Which asset is affected?
          </span>
          <p className="text-cyan-400 font-mono font-bold leading-relaxed">
            {assetName}
          </p>
          <span className="text-[10px] text-slate-400 block font-sans">
            Segment: {sourceAsset?.network_segment || 'APPLICATION'} | IP: {sourceAsset?.ip_address || '10.0.2.25'}
          </span>
        </div>

        {/* Q3: How serious is it? */}
        <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-850 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              3. How serious is it?
            </span>
            <InfoTooltip term="risk_score" />
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold border ${getRiskBadgeColor(riskLevel)}`}>
              {riskLevel}
            </span>
            <span className="text-slate-200 font-mono font-bold">
              {riskScore} / 100 Risk Score
            </span>
          </div>
        </div>

        {/* Q4: What could be affected? */}
        <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-850 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              4. What could be affected?
            </span>
            <InfoTooltip term="blast_radius" />
          </div>
          <p className="text-slate-200 leading-relaxed font-semibold">
            {reachableCount} downstream workloads reachable, threatening <span className="text-purple-400 font-bold">{critCount} Critical Data Vault(s)</span>.
          </p>
        </div>

        {/* Q5: What does ABRIX recommend? */}
        <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-850 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              5. What does ABRIX recommend?
            </span>
            <InfoTooltip term="abrix_score" />
          </div>
          <p className="text-emerald-400 font-semibold leading-relaxed">
            {recommendedStrategy?.strategy_name || 'Adaptive Minimum-Impact Containment'}
          </p>
        </div>

        {/* Q6: Why does ABRIX recommend it? */}
        <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-850 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            6. Why this recommendation?
          </span>
          <p className="text-slate-300 leading-relaxed">
            {recommendedStrategy?.rationale || `Surgically cuts attack traversal paths to high-value assets while preserving ${Math.round(100 - disrupt)}% of customer business uptime.`}
          </p>
        </div>
      </div>

      {/* Q7: What happens if we apply it? (Full-width callout) */}
      <div className="p-3.5 bg-cyan-950/30 rounded-xl border border-cyan-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 text-cyan-200">
          <ShieldCheck className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span>
            <strong>7. Expected Result:</strong> Attack threat is mitigated by <strong>{riskRed}%</strong>, quarantining <strong>{isolatedCount}</strong> server(s) and cutting <strong>{severedCount}</strong> dangerous link(s), with disruption held to just <strong>{disrupt}%</strong>.
          </span>
        </div>
      </div>
    </div>
  );
}

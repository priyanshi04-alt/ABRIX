import React from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert, Sparkles, XCircle, TrendingDown, Activity, Info } from 'lucide-react';
import InfoTooltip from './InfoTooltip';

export default function BeforeAfterPanel({ comparisonData }) {
  if (!comparisonData) return null;

  const { before, after, benchmark_comparison } = comparisonData;
  const trad = benchmark_comparison?.traditional;
  const abrix = benchmark_comparison?.abrix;
  const advantage = benchmark_comparison?.advantage;

  return (
    <div className="bg-[#090e1a] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center space-x-1.5">
            <span>Before & After: Traditional Isolation vs ABRIX Containment</span>
            <InfoTooltip term="service_disruption" />
          </h2>
        </div>
        <span className="text-[11px] font-mono text-emerald-400 font-semibold">
          +{advantage?.disruption_avoided_pct || 66}% Collateral Downtime Avoided
        </span>
      </div>

      {/* 2-Column Comparison Cards: Traditional vs ABRIX */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Traditional Baseline */}
        <div className="p-4 rounded-xl bg-slate-950 border border-rose-900/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">
              Traditional Blanket Shutdown
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-800/40 font-semibold">
              Coarse-Grained
            </span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Shuts down the entire subnet or all network interfaces of the server, causing self-inflicted outages to legitimate business operations.
          </p>

          <div className="space-y-2 font-mono text-xs pt-1">
            <div className="flex justify-between py-1 border-b border-slate-850">
              <span className="text-slate-400 font-sans">Residual Threat Risk:</span>
              <span className="text-emerald-400 font-bold">{trad?.residual_risk_pct ?? 4}%</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-850">
              <span className="text-slate-400 font-sans">Workloads Quarantined:</span>
              <span className="text-rose-400 font-bold">{trad?.assets_isolated_count ?? 8} servers (Heavy)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-850">
              <span className="text-slate-400 font-sans">Network Links Cut:</span>
              <span className="text-rose-400 font-bold">{trad?.edges_severed_count ?? 14} links</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-850">
              <span className="text-slate-400 font-sans">Customer Service Disruption:</span>
              <span className="text-rose-400 font-bold text-sm">{trad?.service_disruption_pct ?? 78}% (Catastrophic)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400 font-sans">System Uptime Retained:</span>
              <span className="text-slate-400 font-bold">{trad?.availability_score ?? 22}%</span>
            </div>
          </div>
        </div>

        {/* ABRIX Adaptive Containment */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-cyan-500/50 space-y-3 shadow-[0_0_20px_rgba(6,182,212,0.12)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              ABRIX Adaptive Containment
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 font-bold">
              Optimal Minimum-Impact
            </span>
          </div>

          <p className="text-[11px] text-slate-300 leading-relaxed">
            Surgically severs high-risk attack traversal links to databases while keeping non-vulnerable peer microservices and customer traffic online.
          </p>

          <div className="space-y-2 font-mono text-xs pt-1">
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-300 font-sans">Residual Threat Risk:</span>
              <span className="text-emerald-400 font-bold">{abrix?.residual_risk_pct ?? 6.5}%</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-300 font-sans">Workloads Quarantined:</span>
              <span className="text-cyan-300 font-bold">{abrix?.assets_isolated_count ?? 1} server (Surgical)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-300 font-sans">Network Links Cut:</span>
              <span className="text-cyan-300 font-bold">{abrix?.edges_severed_count ?? 2} high-risk links</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-300 font-sans">Customer Service Disruption:</span>
              <span className="text-emerald-400 font-bold text-sm">{abrix?.service_disruption_pct ?? 12}% (Minimal)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-300 font-sans">System Uptime Retained:</span>
              <span className="text-emerald-400 font-bold">{abrix?.availability_score ?? 88}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Advantage Callout Bar */}
      {advantage && (
        <div className="p-3.5 bg-emerald-950/30 rounded-xl border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 text-emerald-300 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>
              <strong>ABRIX Advantage:</strong> Prevented {advantage.disruption_avoided_pct}% unnecessary downtime, spared {advantage.hosts_spared_count} healthy servers from shutdown, and preserved {advantage.links_preserved_count} operational business links.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { AlertTriangle, ShieldCheck, Activity, Zap, Server, ShieldAlert, CheckCircle2, TrendingDown } from 'lucide-react';
import InfoTooltip from './InfoTooltip';

export default function SummaryCards({ summary, incidentCount = 0, atRiskCount = 0, actionsCount = 0 }) {
  const totalAssets = summary?.total_assets ?? summary?.totalNodes ?? 12;
  const criticalCount = summary?.critical_assets_count ?? 4;
  const activeIncidents = summary?.active_incidents_count ?? incidentCount;
  const assetsAtRisk = summary?.assets_at_risk_count ?? atRiskCount;
  const containmentActions = summary?.containment_actions_count ?? actionsCount;
  const riskReduced = summary?.avg_risk_reduction_pct ?? 92.5;
  const serviceDisruption = summary?.avg_service_disruption_pct ?? 14.2;

  const cards = [
    {
      title: 'Active Incidents',
      value: activeIncidents,
      subtext: activeIncidents > 0 ? 'Threat Detected & Analyzing' : 'All Systems Monitored',
      tooltip: 'risk_score',
      icon: AlertTriangle,
      color: activeIncidents > 0 ? 'text-rose-400 font-bold' : 'text-slate-400',
      borderColor: activeIncidents > 0 ? 'border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.2)]' : 'border-slate-800',
      bgColor: activeIncidents > 0 ? 'bg-rose-950/20' : 'bg-slate-900/60',
    },
    {
      title: 'Critical Vaults',
      value: criticalCount,
      total: totalAssets,
      subtext: 'High-Value DB & DC Assets',
      tooltip: 'critical_asset',
      icon: ShieldAlert,
      color: 'text-purple-400',
      borderColor: 'border-purple-500/30',
      bgColor: 'bg-purple-950/20',
    },
    {
      title: 'Assets at Risk',
      value: assetsAtRisk,
      total: totalAssets,
      subtext: assetsAtRisk > 0 ? 'Reachable Downstream' : 'Perimeter Secured',
      tooltip: 'blast_radius',
      icon: Activity,
      color: assetsAtRisk > 0 ? 'text-amber-400 font-bold' : 'text-slate-400',
      borderColor: assetsAtRisk > 0 ? 'border-amber-500/30' : 'border-slate-800',
      bgColor: assetsAtRisk > 0 ? 'bg-amber-950/20' : 'bg-slate-900/60',
    },
    {
      title: 'Containment Actions',
      value: containmentActions,
      subtext: 'Enforced via Simulation',
      tooltip: 'containment_effectiveness',
      icon: ShieldCheck,
      color: 'text-cyan-400',
      borderColor: 'border-cyan-500/30',
      bgColor: 'bg-cyan-950/20',
    },
    {
      title: 'Threat Reduced',
      value: `${riskReduced}%`,
      subtext: 'Attack Spread Blocked',
      tooltip: 'containment_effectiveness',
      icon: TrendingDown,
      color: 'text-emerald-400 font-bold',
      borderColor: 'border-emerald-500/30',
      bgColor: 'bg-emerald-950/20',
    },
    {
      title: 'Uptime Preserved',
      value: `${Math.round(100 - serviceDisruption)}%`,
      subtext: `Disruption held to ${serviceDisruption}%`,
      tooltip: 'service_disruption',
      icon: Zap,
      color: 'text-blue-400 font-bold',
      borderColor: 'border-blue-500/30',
      bgColor: 'bg-blue-950/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`p-3.5 rounded-xl border ${card.borderColor} ${card.bgColor} backdrop-blur-sm transition-all flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-300 font-medium tracking-tight">{card.title}</span>
              <div className="flex items-center space-x-1">
                <InfoTooltip term={card.tooltip} />
                <Icon className={`w-3.5 h-3.5 ${card.color}`} />
              </div>
            </div>
            <div className="mt-2.5">
              <div className="flex items-baseline space-x-1.5">
                <span className={`text-xl font-mono ${card.color}`}>
                  {card.value}
                </span>
                {card.total !== undefined && (
                  <span className="text-[10px] text-slate-500 font-mono">/ {card.total}</span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">{card.subtext}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

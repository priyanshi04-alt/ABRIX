import React, { useState } from 'react';
import { Skull, Play, Crosshair, Target, Zap, ShieldAlert, AlertTriangle, Layers, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import InfoTooltip from './InfoTooltip';

export default function AttackSimulator({
  nodes = [],
  scenarios = [],
  selectedNode,
  onSimulate,
  onRunScenario,
  isSimulating,
  blastRadius,
  riskAssessment
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [entryPoint, setEntryPoint] = useState('cloud-api-01');
  const [eventType, setEventType] = useState('malware_detection');
  const [severity, setSeverity] = useState(9.0);
  const [confidence, setConfidence] = useState(0.92);
  const [depth, setDepth] = useState(3);

  const handleCustomSimulate = () => {
    const assetId = selectedNode?.id || selectedNode?.nodeKey || entryPoint;
    onSimulate({
      source_asset: assetId,
      event_type: eventType,
      severity: Number(severity),
      confidence: Number(confidence),
      depth: Number(depth),
      description: `Simulated ${eventType.replace('_', ' ')} on ${assetId}`
    });
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'CRITICAL': return 'text-rose-400';
      case 'HIGH': return 'text-amber-400';
      case 'MEDIUM': return 'text-yellow-400';
      default: return 'text-emerald-400';
    }
  };

  const getRiskBg = (level) => {
    switch (level) {
      case 'CRITICAL': return 'bg-rose-950/20 border-rose-500/30';
      case 'HIGH': return 'bg-amber-950/20 border-amber-500/30';
      case 'MEDIUM': return 'bg-yellow-950/20 border-yellow-500/30';
      default: return 'bg-emerald-950/20 border-emerald-500/30';
    }
  };

  return (
    <div className="bg-[#090e1a] border border-slate-800 rounded-2xl p-5 flex flex-col space-y-4 shadow-xl">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <Skull className="w-4 h-4 text-rose-500" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Threat & Incident Simulation Engine
          </h2>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          Non-Destructive Controlled Sandbox
        </span>
      </div>

      {/* 4 Predefined Scenario Cards (Friendly 1-Click Buttons) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
            Choose a Demo Scenario to Test ABRIX
          </label>
          <span className="text-[10px] text-slate-400 font-mono">1-Click Automated Trigger</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {scenarios.map((sc) => (
            <button
              key={sc.scenario_id}
              onClick={() => onRunScenario(sc.scenario_id)}
              disabled={isSimulating}
              className="text-left p-3.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-cyan-500/50 transition-all group active:scale-98 disabled:opacity-50 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-bold text-cyan-400 group-hover:text-cyan-300">
                    {sc.scenario_id}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                    {sc.entry_point_asset}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-slate-100 leading-snug group-hover:text-cyan-200 transition-colors">
                  {sc.name}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {sc.description}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-cyan-400 font-semibold font-mono">
                <span>Run Scenario</span>
                <Play className="w-3 h-3 fill-current" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Expandable Advanced Manual Simulation Controls */}
      <div className="pt-1">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer"
        >
          {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{showAdvanced ? 'Hide Custom Attack Controls' : 'Show Custom Attack & Parameter Controls'}</span>
        </button>

        {showAdvanced && (
          <div className="mt-2.5 p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 text-xs animate-fade-in">
            <div className="flex items-center space-x-2 text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              <Target className="w-3.5 h-3.5 text-cyan-400" />
              <span>Configure Custom Threat Parameters</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Target */}
              <div>
                <label className="block text-[10px] font-medium text-slate-400 mb-1">
                  Patient Zero Workload
                </label>
                <select
                  value={selectedNode?.id || selectedNode?.nodeKey || entryPoint}
                  onChange={(e) => setEntryPoint(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  {nodes.map((n) => {
                    const nid = n.id || n.nodeKey;
                    return (
                      <option key={nid} value={nid}>
                        {nid} ({n.network_segment || n.segment})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Event Type */}
              <div>
                <label className="block text-[10px] font-medium text-slate-400 mb-1">
                  Threat Type
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="malware_detection">malware_detection</option>
                  <option value="lateral_movement">lateral_movement</option>
                  <option value="credential_compromise">credential_compromise</option>
                  <option value="data_exfiltration">data_exfiltration</option>
                  <option value="privilege_escalation">privilege_escalation</option>
                  <option value="network_anomaly">network_anomaly</option>
                </select>
              </div>

              {/* Severity */}
              <div>
                <label className="block text-[10px] font-medium text-slate-400 mb-1">
                  Severity: <span className="text-cyan-400 font-mono font-bold">{severity}/10</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 mt-2"
                />
              </div>

              {/* Confidence */}
              <div>
                <label className="block text-[10px] font-medium text-slate-400 mb-1">
                  Confidence: <span className="text-cyan-400 font-mono font-bold">{Math.round(confidence * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={confidence}
                  onChange={(e) => setConfidence(e.target.value)}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 mt-2"
                />
              </div>

              {/* Depth */}
              <div>
                <label className="block text-[10px] font-medium text-slate-400 mb-1">
                  Propagation Depth: <span className="text-cyan-400 font-mono font-bold">{depth} Hops</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="4"
                  value={depth}
                  onChange={(e) => setDepth(e.target.value)}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400 mt-2"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={handleCustomSimulate}
                disabled={isSimulating}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-lg font-bold text-xs bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_15px_rgba(225,29,72,0.4)] transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <Play className={`w-3.5 h-3.5 fill-current ${isSimulating ? 'animate-spin' : ''}`} />
                <span>{isSimulating ? 'Analyzing & Simulating...' : 'Simulate Custom Attack'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Real-time Risk Assessment & Blast Radius Analysis Results */}
      {(riskAssessment || blastRadius) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* Risk Factors Breakdown */}
          {riskAssessment && (
            <div className={`p-4 rounded-xl border ${getRiskBg(riskAssessment.risk_level)} space-y-3`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <ShieldAlert className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                    Risk Breakdown ({riskAssessment.asset_id})
                  </span>
                  <InfoTooltip term="risk_score" />
                </div>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${getRiskBg(riskAssessment.risk_level)} ${getRiskColor(riskAssessment.risk_level)}`}>
                  {riskAssessment.risk_level} ({riskAssessment.risk_score}/100)
                </span>
              </div>

              {/* 6 Weighted Factors */}
              <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
                <div className="p-2 bg-slate-900/90 rounded border border-slate-800">
                  <span className="text-slate-400 block font-sans">Severity (30%)</span>
                  <span className="text-rose-400 font-bold text-xs">{riskAssessment.factors?.severity}</span>
                </div>
                <div className="p-2 bg-slate-900/90 rounded border border-slate-800">
                  <span className="text-slate-400 block font-sans">Criticality (20%)</span>
                  <span className="text-purple-400 font-bold text-xs">{riskAssessment.factors?.criticality}</span>
                </div>
                <div className="p-2 bg-slate-900/90 rounded border border-slate-800">
                  <span className="text-slate-400 block font-sans">Exposure (15%)</span>
                  <span className="text-amber-400 font-bold text-xs">{riskAssessment.factors?.exposure}</span>
                </div>
                <div className="p-2 bg-slate-900/90 rounded border border-slate-800">
                  <span className="text-slate-400 block font-sans">Dep Risk (15%)</span>
                  <span className="text-yellow-400 font-bold text-xs">{riskAssessment.factors?.dependency_risk}</span>
                </div>
                <div className="p-2 bg-slate-900/90 rounded border border-slate-800">
                  <span className="text-slate-400 block font-sans">Confidence (10%)</span>
                  <span className="text-cyan-400 font-bold text-xs">{riskAssessment.factors?.confidence}</span>
                </div>
                <div className="p-2 bg-slate-900/90 rounded border border-slate-800">
                  <span className="text-slate-400 block font-sans">Propagation (10%)</span>
                  <span className="text-blue-400 font-bold text-xs">{riskAssessment.factors?.propagation}</span>
                </div>
              </div>
            </div>
          )}

          {/* Blast Radius Breakdown */}
          {blastRadius && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <Crosshair className="w-4 h-4 text-rose-400" />
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                    Blast Radius ({blastRadius.blast_radius_count} Reachable Hosts)
                  </span>
                  <InfoTooltip term="blast_radius" />
                </div>
                <span className="text-xs font-mono text-purple-400 font-bold">
                  {blastRadius.critical_assets?.length || 0} Critical Vault(s) Threatened
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-400 font-medium text-[11px]">Direct 1-Hop:</span>
                  {(blastRadius.direct_assets || []).length === 0 ? (
                    <span className="text-slate-500 font-mono text-[10px]">None</span>
                  ) : (
                    blastRadius.direct_assets.map(a => (
                      <span key={a} className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-900 text-amber-300 border border-slate-700">
                        {a}
                      </span>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-400 font-medium text-[11px]">Critical Vaults:</span>
                  {(blastRadius.critical_assets || []).length === 0 ? (
                    <span className="text-emerald-400 font-mono text-[10px]">0 Vaults Threatened</span>
                  ) : (
                    blastRadius.critical_assets.map(a => (
                      <span key={a} className="px-2 py-0.5 rounded font-mono text-[10px] bg-purple-950/60 text-purple-300 border border-purple-700 font-bold">
                        {a} (High Value)
                      </span>
                    ))
                  )}
                </div>

                {blastRadius.estimated_impact && (
                  <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800">
                    <span>Segments Traversed: {blastRadius.estimated_impact.affected_segments?.join(', ') || 'N/A'}</span>
                    <span>Max Propagation: {blastRadius.max_depth} Hops</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

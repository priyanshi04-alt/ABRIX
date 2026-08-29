import React, { useState } from 'react';
import { Server, Shield, AlertOctagon, Lock, Eye, Database, Cloud, Radio, Cpu, Network, ShieldCheck, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import InfoTooltip from './InfoTooltip';

const HYBRID_ZONES = {
  ZONE_CLOUD_DMZ: { title: 'Cloud Ingress DMZ', x: 30, y: 30, w: 200, h: 480, color: '#06b6d4', env: 'CLOUD' },
  ZONE_CLOUD_APP: { title: 'Cloud Application Tier', x: 250, y: 30, w: 230, h: 480, color: '#10b981', env: 'CLOUD' },
  ZONE_CLOUD_DATA: { title: 'Cloud Database Vault', x: 500, y: 30, w: 200, h: 480, color: '#a855f7', env: 'CLOUD' },
  ZONE_ONPREM_INT: { title: 'On-Premises Internal Tier', x: 720, y: 30, w: 240, h: 480, color: '#f59e0b', env: 'ONPREM' },
  ZONE_ONPREM_MGMT: { title: 'On-Premises Management & DB', x: 980, y: 30, w: 230, h: 480, color: '#ec4899', env: 'ONPREM' },
};

const NODE_LAYOUT = {
  // Cloud Workloads
  'cloud-web-01': { x: 130, y: 260, label: 'Cloud Web Gateway', type: 'GW', segment: 'DMZ' },
  'cloud-api-01': { x: 360, y: 160, label: 'Cloud API Gateway', type: 'API', segment: 'APPLICATION' },
  'cloud-auth-01': { x: 360, y: 300, label: 'Cloud Identity Broker', type: 'AUTH', segment: 'APPLICATION' },
  'cloud-etl-01': { x: 360, y: 440, label: 'Analytics Pipeline', type: 'ETL', segment: 'APPLICATION' },
  'cloud-db-01': { x: 600, y: 200, label: 'Aurora PostgreSQL DB', type: 'DB', segment: 'DATABASE' },
  'cloud-storage-01': { x: 600, y: 380, label: 'S3 Data Lake Vault', type: 'S3', segment: 'DATABASE' },

  // On-Premises Workloads
  'onprem-auth-01': { x: 840, y: 130, label: 'On-Prem SSO Bridge', type: 'SSO', segment: 'INTERNAL' },
  'onprem-dc-01': { x: 840, y: 270, label: 'Active Directory DC', type: 'DC', segment: 'INTERNAL' },
  'onprem-file-01': { x: 840, y: 410, label: 'Enterprise NAS Share', type: 'NAS', segment: 'INTERNAL' },
  'onprem-db-01': { x: 1090, y: 150, label: 'Financial Oracle DB', type: 'DB', segment: 'DATABASE' },
  'onprem-bastion-01': { x: 1090, y: 290, label: 'Admin PAM Bastion', type: 'PAM', segment: 'MANAGEMENT' },
  'onprem-monitoring-01': { x: 1090, y: 430, label: 'Central SIEM Monitor', type: 'SIEM', segment: 'MANAGEMENT' },
};

export default function TopologyGraph({
  nodes = [],
  edges = [],
  selectedNode,
  onSelectNode,
  blastRadius = null,
  severedEdges = [],
  isolatedNodes = [],
}) {
  const [showTechnicalInspector, setShowTechnicalInspector] = useState(false);

  const reachableSet = new Set(blastRadius?.all_affected_assets || blastRadius?.reachableNodeKeys || []);
  const directSet = new Set(blastRadius?.direct_assets || []);
  const criticalSet = new Set(blastRadius?.critical_assets || blastRadius?.threatenedCriticalNodeKeys || []);
  const isolatedSet = new Set(isolatedNodes || []);

  const severedEdgeSet = new Set();
  if (Array.isArray(severedEdges)) {
    severedEdges.forEach(e => {
      if (typeof e === 'string') severedEdgeSet.add(e);
      else if (e?.id) severedEdgeSet.add(String(e.id));
      else if (e?.source && e?.target) severedEdgeSet.add(`${e.source}->${e.target}`);
    });
  }

  return (
    <div className="bg-[#090e1a] border border-slate-800 rounded-2xl p-4 flex flex-col relative overflow-hidden shadow-xl">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div className="flex items-center space-x-2">
          <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center space-x-1.5">
            <span>Hybrid Datacenter Infrastructure & Blast Radius Map</span>
            <InfoTooltip term="blast_radius" />
          </h2>
        </div>

        {/* 5 Clear Statuses Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-300">
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
            <span>Healthy</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" />
            <span>Suspicious</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block shadow-[0_0_8px_rgba(244,63,94,0.7)] animate-ping" />
            <span>Compromised</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
            <span>Isolated</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-3 h-0.5 border-b-2 border-dashed border-rose-500 inline-block" />
            <span>Severed Link</span>
          </span>
        </div>
      </div>

      {/* SVG Datacenter Canvas */}
      <div className="w-full overflow-x-auto rounded-xl bg-slate-950/60 border border-slate-850 p-2">
        <svg viewBox="0 0 1240 530" className="w-full min-w-[960px] h-[440px] select-none">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
            </marker>
            <marker id="arrow-blast" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
            </marker>
            <marker id="arrow-severed" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
            </marker>
          </defs>

          {/* Zones Background */}
          {Object.entries(HYBRID_ZONES).map(([zKey, z]) => (
            <g key={zKey}>
              <rect
                x={z.x}
                y={z.y}
                width={z.w}
                height={z.h}
                rx={14}
                fill="#0b1324"
                stroke={z.color}
                strokeWidth={1.2}
                strokeDasharray="4 4"
                opacity={0.35}
              />
              <text
                x={z.x + 12}
                y={z.y + 22}
                fill={z.color}
                fontSize="11"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                opacity={0.9}
              >
                {z.title}
              </text>
            </g>
          ))}

          {/* Network Dependencies / Edges */}
          {edges.map((edge) => {
            const srcId = edge.source_asset_id || edge.sourceNodeKey || edge.source;
            const tgtId = edge.target_asset_id || edge.targetNodeKey || edge.target;
            const srcPos = NODE_LAYOUT[srcId];
            const tgtPos = NODE_LAYOUT[tgtId];
            if (!srcPos || !tgtPos) return null;

            const edgeKeyStr = `${srcId}->${tgtId}`;
            const isSevered = edge.is_severed || edge.isSevered || severedEdgeSet.has(String(edge.id)) || severedEdgeSet.has(edgeKeyStr);
            const isBlastEdge = directSet.has(tgtId) || reachableSet.has(tgtId);

            let strokeColor = '#1e293b';
            let strokeWidth = 1.5;
            let marker = 'url(#arrow)';
            let dashArray = 'none';

            if (isSevered) {
              strokeColor = '#f43f5e';
              strokeWidth = 2.5;
              marker = 'url(#arrow-severed)';
              dashArray = '5 5';
            } else if (isBlastEdge) {
              strokeColor = '#f59e0b';
              strokeWidth = 2;
              marker = 'url(#arrow-blast)';
            }

            const midX = (srcPos.x + tgtPos.x) / 2;
            const midY = (srcPos.y + tgtPos.y) / 2;

            return (
              <g key={`${srcId}-${tgtId}-${edge.id || ''}`}>
                <line
                  x1={srcPos.x}
                  y1={srcPos.y}
                  x2={tgtPos.x}
                  y2={tgtPos.y}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray={dashArray}
                  markerEnd={marker}
                  opacity={isSevered ? 0.9 : 0.75}
                />
                {isSevered && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <circle r={8} fill="#f43f5e" />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fill="#fff"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      ✕
                    </text>
                  </g>
                )}
                {edge.protocol && !isSevered && (
                  <text
                    x={midX}
                    y={midY - 4}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    {edge.protocol}
                  </text>
                )}
              </g>
            );
          })}

          {/* Datacenter Workload Nodes */}
          {nodes.map((node) => {
            const nodeId = node.id || node.nodeKey;
            const pos = NODE_LAYOUT[nodeId];
            if (!pos) return null;

            const isSelected = selectedNode?.id === nodeId || selectedNode?.nodeKey === nodeId;
            const isCompromised = node.status === 'compromised' || node.isCompromised;
            const isIsolated = node.status === 'isolated' || node.isIsolated || isolatedSet.has(nodeId);
            const isSuspicious = node.status === 'suspicious';
            const isReachable = reachableSet.has(nodeId);
            const isCritical = (node.criticality >= 8.0) || criticalSet.has(nodeId);

            let nodeBg = '#0f172a';
            let nodeBorder = '#334155';
            let textColor = '#cbd5e1';

            if (isCompromised) {
              nodeBg = '#4c0519';
              nodeBorder = '#f43f5e';
              textColor = '#fecdd3';
            } else if (isIsolated) {
              nodeBg = '#422006';
              nodeBorder = '#eab308';
              textColor = '#fef08a';
            } else if (isCritical && isReachable) {
              nodeBg = '#3b0764';
              nodeBorder = '#c084fc';
              textColor = '#f3e8ff';
            } else if (isReachable) {
              nodeBg = '#272007';
              nodeBorder = '#f59e0b';
              textColor = '#fde68a';
            } else if (isSuspicious) {
              nodeBg = '#291b00';
              nodeBorder = '#facc15';
              textColor = '#fef08a';
            } else if (isCritical) {
              nodeBg = '#1e1b4b';
              nodeBorder = '#818cf8';
              textColor = '#e0e7ff';
            }

            return (
              <g
                key={nodeId}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={() => onSelectNode(node)}
                className="cursor-pointer group"
              >
                {/* Ping animation for Compromised Node */}
                {isCompromised && (
                  <circle r={28} fill="none" stroke="#f43f5e" strokeWidth={2} opacity={0.7} className="animate-ping" />
                )}

                {/* Pulsing ring for At-Risk Critical Nodes */}
                {isCritical && isReachable && !isCompromised && (
                  <circle r={27} fill="none" stroke="#c084fc" strokeWidth={2} opacity={0.6} className="animate-pulse" />
                )}

                {/* Node Circle */}
                <circle
                  r={21}
                  fill={nodeBg}
                  stroke={isSelected ? '#06b6d4' : nodeBorder}
                  strokeWidth={isSelected ? 3.5 : 2}
                  className="transition-all duration-200"
                />

                {/* Icon text */}
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fill={isCompromised ? '#f43f5e' : (isIsolated ? '#eab308' : (isCritical ? '#a855f7' : '#06b6d4'))}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {pos.type}
                </text>

                {/* Node Name Label */}
                <text
                  x={0}
                  y={34}
                  textAnchor="middle"
                  fill={isSelected ? '#06b6d4' : textColor}
                  fontSize="11"
                  fontWeight="600"
                >
                  {pos.label}
                </text>

                {/* Node ID / IP */}
                <text
                  x={0}
                  y={47}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {nodeId}
                </text>

                {/* Status Indicator Dot */}
                <circle
                  cx={14}
                  cy={-14}
                  r={4.5}
                  fill={isCompromised ? '#f43f5e' : (isIsolated ? '#eab308' : (isSuspicious ? '#facc15' : (isReachable ? '#f59e0b' : '#10b981')))}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Expandable Technical Inspector Toggle */}
      <div className="mt-2.5">
        <button
          onClick={() => setShowTechnicalInspector(!showTechnicalInspector)}
          className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer"
        >
          {showTechnicalInspector ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{showTechnicalInspector ? 'Hide Technical Node Inspector' : 'Show Technical Node Inspector & Topology Details'}</span>
        </button>

        {showTechnicalInspector && (
          <div className="mt-2 p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs animate-fade-in">
            {selectedNode ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <span className="font-mono text-cyan-400 font-bold">{selectedNode.id || selectedNode.nodeKey}</span>
                  <span className="text-slate-200 font-semibold">{selectedNode.name}</span>
                  <span className="text-slate-400 font-mono">({selectedNode.ip_address || selectedNode.ipAddress})</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                    Segment: {selectedNode.network_segment || selectedNode.segment || 'APPLICATION'}
                  </span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-slate-400">
                    Criticality: <strong className="text-slate-100">{selectedNode.criticality || selectedNode.criticalityScore}/10</strong>
                  </span>
                  <span className="text-slate-400">
                    Services: <strong className="text-slate-300">{(selectedNode.services || []).join(', ') || 'N/A'}</strong>
                  </span>
                  <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                    (selectedNode.status === 'compromised' || selectedNode.isCompromised)
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : (selectedNode.status === 'isolated' || selectedNode.isIsolated)
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}>
                    {(selectedNode.status || 'HEALTHY').toUpperCase()}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-slate-500 italic text-[11px]">
                Click on any workload node in the diagram above to inspect its IP, services, and connectivity.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

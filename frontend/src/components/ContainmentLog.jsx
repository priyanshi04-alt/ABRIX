import React, { useState } from 'react';
import { Terminal, Shield, AlertTriangle, FileCheck, CheckCircle2, History } from 'lucide-react';

export default function ContainmentLog({ auditLogs = [], events = [] }) {
  const [tab, setTab] = useState('audit'); // 'audit' or 'events'

  return (
    <div className="bg-[#090e1a] border border-slate-800 rounded-2xl p-5 space-y-3.5 shadow-xl">
      {/* Header with Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <History className="w-4 h-4 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Immutable Audit Trail & Telemetry Stream
          </h2>
        </div>

        <div className="flex items-center space-x-2 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-mono">
          <button
            onClick={() => setTab('audit')}
            className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
              tab === 'audit'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Audit Log ({auditLogs.length})
          </button>
          <button
            onClick={() => setTab('events')}
            className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
              tab === 'events'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Security Events ({events.length})
          </button>
        </div>
      </div>

      {/* Stream Container */}
      <div className="bg-slate-950 rounded-xl p-3.5 max-h-56 overflow-y-auto space-y-2 font-mono text-xs border border-slate-800/80">
        {tab === 'audit' ? (
          auditLogs.length === 0 ? (
            <div className="text-slate-500 text-center py-4">No audit actions recorded yet.</div>
          ) : (
            auditLogs.map((log, idx) => {
              const isApproved = log.decision === 'APPROVED' || log.decision === 'DEMO_EXECUTED';
              const isRestored = log.action === 'RESTORE_WORKLOAD';
              const isScenario = log.action === 'TRIGGER_ATTACK_SCENARIO';

              return (
                <div
                  key={log.action_id || idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 py-1.5 border-b border-slate-900 last:border-0"
                >
                  <div className="flex items-start space-x-2">
                    <span className="text-slate-500 text-[10px] whitespace-nowrap pt-0.5">
                      [{new Date(log.timestamp || Date.now()).toLocaleTimeString()}]
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        isApproved
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : isRestored
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                          : isScenario
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {log.action}
                    </span>
                    <span className="text-slate-300 text-[11px]">{log.reason || log.target}</span>
                  </div>

                  <div className="flex items-center space-x-2 text-[10px] text-slate-400 sm:self-center pl-10 sm:pl-0">
                    <span className="text-slate-500">Target: <strong className="text-slate-300">{log.target}</strong></span>
                    <span className="text-slate-500">Actor: <strong className="text-cyan-400">{log.actor}</strong></span>
                  </div>
                </div>
              );
            })
          )
        ) : (
          events.length === 0 ? (
            <div className="text-slate-500 text-center py-4">No telemetry events logged yet.</div>
          ) : (
            events.map((ev, idx) => (
              <div
                key={ev.event_id || idx}
                className="flex items-start space-x-2 py-1.5 border-b border-slate-900 last:border-0"
              >
                <span className="text-slate-500 text-[10px] whitespace-nowrap pt-0.5">
                  [{new Date(ev.timestamp || Date.now()).toLocaleTimeString()}]
                </span>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    ev.severity >= 8.0
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : ev.severity >= 5.0
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  }`}
                >
                  {ev.event_type}
                </span>
                <span className="text-slate-300 flex-1 text-[11px]">{ev.description}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Sev: {ev.severity} | Conf: {Math.round(ev.confidence * 100)}%
                </span>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
}

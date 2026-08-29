import React from 'react';
import { ShieldAlert, RefreshCw, Play, RotateCcw, Server, Activity, Database, CheckCircle, Radio } from 'lucide-react';

export default function Header({
  onReset,
  isResetting,
  onRunDemo,
  isDemoRunning,
  onRestore,
  isRestoring,
  nodeCount = 12,
  edgeCount = 17,
  backendStatus = 'ONLINE'
}) {
  return (
    <header className="border-b border-cyber-800 bg-[#090e1a]/95 backdrop-blur-md sticky top-0 z-50 px-6 py-3.5 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Logo & Title */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.25)]">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-lg font-bold tracking-wider text-white">ABRIX</h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-semibold">
                HYBRID-SOC v1.0
              </span>
              <span className="flex items-center space-x-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping" />
                <span>{backendStatus}</span>
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Adaptive Blast-Radius Isolation Framework for Minimum-Impact Containment
            </p>
          </div>
        </div>

        {/* Action Controls & Metric Badges */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Topology Counter Badges */}
          <div className="hidden lg:flex items-center space-x-3 text-xs font-mono text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
            <div className="flex items-center space-x-1.5 text-cyan-400">
              <Server className="w-3.5 h-3.5" />
              <span>{nodeCount} Nodes</span>
            </div>
            <span className="text-slate-700">|</span>
            <div className="flex items-center space-x-1.5 text-emerald-400">
              <Activity className="w-3.5 h-3.5" />
              <span>{edgeCount} Edges</span>
            </div>
            <span className="text-slate-700">|</span>
            <div className="flex items-center space-x-1.5 text-purple-400">
              <Database className="w-3.5 h-3.5" />
              <span>Hybrid DC</span>
            </div>
          </div>

          {/* 1-Click Run Demo Button */}
          <button
            onClick={onRunDemo}
            disabled={isDemoRunning}
            className="flex items-center space-x-1.5 text-xs font-bold px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-sans shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Play className={`w-3.5 h-3.5 fill-current ${isDemoRunning ? 'animate-spin' : ''}`} />
            <span>{isDemoRunning ? 'Running Demo...' : 'Run 1-Click Demo'}</span>
          </button>

          {/* Restore Infrastructure Button */}
          <button
            onClick={onRestore}
            disabled={isRestoring}
            className="flex items-center space-x-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 border border-emerald-700/50 hover:border-emerald-500 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRestoring ? 'animate-spin' : ''}`} />
            <span>Restore DC</span>
          </button>

          {/* Reset Baseline Button */}
          <button
            onClick={onReset}
            disabled={isResetting}
            className="flex items-center space-x-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-500 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin text-cyan-400' : ''}`} />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}

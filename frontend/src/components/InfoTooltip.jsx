import React, { useState } from 'react';
import { HelpCircle, Info } from 'lucide-react';

const GLOSSARY = {
  risk_score: {
    title: "Risk Score (0 - 100)",
    text: "A combined score estimating how dangerous the threat is. Calculated from attack severity, how critical the target server is, and how easily the attack could spread."
  },
  blast_radius: {
    title: "Blast Radius",
    text: "The chain of downstream servers, microservices, and databases the attacker could reach and compromise if not isolated."
  },
  containment_effectiveness: {
    title: "Containment Effectiveness",
    text: "The percentage of potential attack paths successfully blocked by this isolation boundary."
  },
  service_disruption: {
    title: "Service Disruption",
    text: "The percentage of legitimate business and customer services accidentally shut down as collateral damage during isolation."
  },
  abrix_score: {
    title: "ABRIX Utility Score",
    text: "An optimization score that rewards high attack containment while heavily penalizing unnecessary customer service downtime."
  },
  critical_asset: {
    title: "Critical Asset",
    text: "High-value datacenter infrastructure (such as transactional database vaults and Domain Controllers) that must be protected at all costs."
  }
};

export default function InfoTooltip({ term, className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const info = GLOSSARY[term] || { title: "Metric Info", text: term };

  return (
    <span className={`relative inline-flex items-center align-middle ${className}`}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className="text-slate-400 hover:text-cyan-400 transition-colors p-0.5 focus:outline-none cursor-pointer"
        aria-label="More info"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl text-left pointer-events-none transition-all">
          <div className="flex items-center space-x-1.5 text-cyan-400 font-bold text-xs mb-1">
            <Info className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{info.title}</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed font-sans font-normal">
            {info.text}
          </p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-700" />
        </div>
      )}
    </span>
  );
}

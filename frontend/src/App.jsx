import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import GuidedWorkflowStepper from './components/GuidedWorkflowStepper';
import IncidentExecutiveSummary from './components/IncidentExecutiveSummary';
import TopologyGraph from './components/TopologyGraph';
import AttackSimulator from './components/AttackSimulator';
import StrategyComparator from './components/StrategyComparator';
import BeforeAfterPanel from './components/BeforeAfterPanel';
import ExplainabilityPanel from './components/ExplainabilityPanel';
import ContainmentLog from './components/ContainmentLog';
import ConfirmationModal from './components/ConfirmationModal';

import {
  fetchHealth,
  fetchTopology,
  resetTopology,
  fetchDashboardSummary,
  fetchScenarios,
  runScenario,
  runDemo,
  evaluateContainment,
  simulateContainmentAction,
  approveContainment,
  restoreTopology,
  fetchAuditTrail,
  fetchEvents,
  ingestSecurityEvent
} from './services/api';

export default function App() {
  const [topology, setTopology] = useState(null);
  const [summary, setSummary] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [events, setEvents] = useState([]);
  const [backendStatus, setBackendStatus] = useState('CHECKING');
  const [errorMessage, setErrorMessage] = useState(null);

  const [workflowStep, setWorkflowStep] = useState(1);
  const [selectedNode, setSelectedNode] = useState(null);
  const [currentIncidentId, setCurrentIncidentId] = useState(null);
  const [incidentDescription, setIncidentDescription] = useState(null);
  const [riskAssessment, setRiskAssessment] = useState(null);
  const [blastRadius, setBlastRadius] = useState(null);
  const [strategies, setStrategies] = useState([]);
  const [explanation, setExplanation] = useState([]);
  const [beforeAfterData, setBeforeAfterData] = useState(null);

  const [activeStrategyType, setActiveStrategyType] = useState(null);
  const [severedEdges, setSeveredEdges] = useState([]);
  const [isolatedNodes, setIsolatedNodes] = useState([]);

  // Confirmation Modal state
  const [pendingStrategy, setPendingStrategy] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isSimulating, setIsSimulating] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isDemoRunning, setIsDemoRunning] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setErrorMessage(null);
      // 1. Health check
      const health = await fetchHealth();
      setBackendStatus(health.status === 'HEALTHY' ? 'ONLINE (FastAPI)' : 'OFFLINE');

      // 2. Topology graph
      const topo = await fetchTopology();
      if (topo) setTopology(topo);

      // 3. Dashboard summary
      const sum = await fetchDashboardSummary();
      if (sum) setSummary(sum);

      // 4. Attack Scenarios
      const scs = await fetchScenarios();
      setScenarios(scs);

      // 5. Audit & Events
      const audits = await fetchAuditTrail();
      setAuditLogs(audits);

      const evs = await fetchEvents();
      setEvents(evs);
    } catch (err) {
      console.error('Initialization error:', err);
      setErrorMessage('Could not connect to the backend server. Please verify FastAPI is running on port 8000.');
    }
  };

  const refreshState = async () => {
    try {
      const topo = await fetchTopology();
      if (topo) setTopology(topo);
      const sum = await fetchDashboardSummary();
      if (sum) setSummary(sum);
      const audits = await fetchAuditTrail();
      setAuditLogs(audits);
      const evs = await fetchEvents();
      setEvents(evs);
    } catch (err) {
      console.warn('State refresh warning:', err);
    }
  };

  // 1-Click Automated Demo Handler
  const handleRunDemo = async () => {
    setIsDemoRunning(true);
    setWorkflowStep(1);
    try {
      const demoRes = await runDemo();
      if (demoRes && demoRes.analysis) {
        const analysis = demoRes.analysis;
        setCurrentIncidentId(analysis.incident_id);
        setIncidentDescription('Malware reverse-shell and unauthorized database queries detected on Cloud Core API Gateway.');
        setRiskAssessment(analysis.risk_assessment);
        setBlastRadius(analysis.blast_radius);
        setStrategies(analysis.strategies || []);
        setExplanation(analysis.explanation || []);
        setBeforeAfterData(analysis.before_after_comparison);

        const rec = analysis.recommended_strategy;
        if (rec) {
          setActiveStrategyType(rec.strategy_type);
          setIsolatedNodes(rec.isolated_assets || []);
          setSeveredEdges(rec.severed_dependencies || []);
        }

        if (topology?.nodes) {
          const pz = topology.nodes.find(n => n.id === analysis.source_asset);
          if (pz) setSelectedNode(pz);
        }
        setWorkflowStep(7); // Completed & Monitored
      }
      await refreshState();
    } catch (err) {
      setErrorMessage('Demo execution encountered an issue. Try clicking Reset and running again.');
    } finally {
      setIsDemoRunning(false);
    }
  };

  // Run Predefined Scenario
  const handleRunScenario = async (scenarioId) => {
    setIsSimulating(true);
    setWorkflowStep(1);
    try {
      const matchedSc = scenarios.find(s => s.scenario_id === scenarioId);
      const analysis = await runScenario(scenarioId);
      if (analysis) {
        setCurrentIncidentId(analysis.incident_id);
        setIncidentDescription(matchedSc?.description || `Predefined Scenario ${scenarioId} executed.`);
        setRiskAssessment(analysis.risk_assessment);
        setBlastRadius(analysis.blast_radius);
        setStrategies(analysis.strategies || []);
        setExplanation(analysis.explanation || []);
        setBeforeAfterData(analysis.before_after_comparison);

        setActiveStrategyType(null);
        setIsolatedNodes([]);
        setSeveredEdges([]);

        if (topology?.nodes) {
          const pz = topology.nodes.find(n => n.id === analysis.source_asset);
          if (pz) setSelectedNode(pz);
        }
        setWorkflowStep(5); // Review Expected Impact
      }
      await refreshState();
    } catch (err) {
      setErrorMessage(`Scenario ${scenarioId} execution failed. Please check network connectivity.`);
    } finally {
      setIsSimulating(false);
    }
  };

  // Custom Attack Simulation
  const handleCustomSimulate = async (payload) => {
    setIsSimulating(true);
    setWorkflowStep(1);
    try {
      await ingestSecurityEvent({
        source_asset: payload.source_asset,
        event_type: payload.event_type,
        severity: payload.severity,
        confidence: payload.confidence,
        description: payload.description
      });

      const analysis = await evaluateContainment(payload.source_asset, payload.depth);
      if (analysis) {
        setCurrentIncidentId(analysis.incident_id);
        setIncidentDescription(payload.description);
        setRiskAssessment(analysis.risk_assessment);
        setBlastRadius(analysis.blast_radius);
        setStrategies(analysis.strategies || []);
        setExplanation(analysis.explanation || []);
        setBeforeAfterData(analysis.before_after_comparison);

        setActiveStrategyType(null);
        setIsolatedNodes([]);
        setSeveredEdges([]);

        if (topology?.nodes) {
          const pz = topology.nodes.find(n => n.id === payload.source_asset);
          if (pz) setSelectedNode(pz);
        }
        setWorkflowStep(5); // Review Expected Impact
      }
      await refreshState();
    } catch (err) {
      setErrorMessage('Custom attack simulation failed. Verify parameters.');
    } finally {
      setIsSimulating(false);
    }
  };

  // Open Confirmation Modal
  const handleOpenConfirmation = (strategy) => {
    setPendingStrategy(strategy);
    setIsModalOpen(true);
  };

  // Confirm and Enforce Containment from Modal
  const handleConfirmContainment = async () => {
    if (!pendingStrategy) return;
    setIsExecuting(true);
    try {
      const stratType = pendingStrategy.strategy_type || pendingStrategy.strategyType;
      const isolated = pendingStrategy.isolated_assets || pendingStrategy.isolatedNodeKeys || [];
      const severed = pendingStrategy.severed_dependencies || pendingStrategy.severedEdgeKeys || [];

      setActiveStrategyType(stratType);
      setIsolatedNodes(isolated);
      setSeveredEdges(severed);

      await simulateContainmentAction({
        incident_id: currentIncidentId,
        strategy_type: stratType,
        isolated_assets: isolated,
        severed_edges: severed,
        reason: `Enforced ${pendingStrategy.strategy_name || stratType}: ${isolated.length} hosts quarantined, ${severed.length} edges severed.`
      });

      setWorkflowStep(6); // Containment Enforced
      await refreshState();
      setIsModalOpen(false);
    } catch (err) {
      setErrorMessage('Containment enforcement failed. Please retry.');
    } finally {
      setIsExecuting(false);
    }
  };

  // Restore Infrastructure
  const handleRestore = async () => {
    setIsRestoring(true);
    try {
      await restoreTopology();
      setBlastRadius(null);
      setRiskAssessment(null);
      setIncidentDescription(null);
      setStrategies([]);
      setExplanation([]);
      setBeforeAfterData(null);
      setActiveStrategyType(null);
      setSeveredEdges([]);
      setIsolatedNodes([]);
      setCurrentIncidentId(null);
      setSelectedNode(null);
      setWorkflowStep(1);
      await refreshState();
    } catch (err) {
      setErrorMessage('Datacenter restoration failed.');
    } finally {
      setIsRestoring(false);
    }
  };

  // Reset Everything to Baseline
  const handleReset = async () => {
    setIsResetting(true);
    try {
      await resetTopology();
      setBlastRadius(null);
      setRiskAssessment(null);
      setIncidentDescription(null);
      setStrategies([]);
      setExplanation([]);
      setBeforeAfterData(null);
      setActiveStrategyType(null);
      setSeveredEdges([]);
      setIsolatedNodes([]);
      setCurrentIncidentId(null);
      setSelectedNode(null);
      setWorkflowStep(1);
      await loadInitialData();
    } catch (err) {
      setErrorMessage('Datacenter reset failed.');
    } finally {
      setIsResetting(false);
    }
  };

  const recommendedStrategy = strategies.find(s => s.recommended) || strategies[0];

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-slate-950 font-sans">
      {/* App Header */}
      <Header
        onReset={handleReset}
        isResetting={isResetting}
        onRunDemo={handleRunDemo}
        isDemoRunning={isDemoRunning}
        onRestore={handleRestore}
        isRestoring={isRestoring}
        nodeCount={topology?.nodes?.length || 12}
        edgeCount={topology?.edges?.length || 17}
        backendStatus={backendStatus}
      />

      {/* Main Console Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Error Alert Banner */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-500/50 flex items-center justify-between gap-3 text-xs text-rose-200 animate-fade-in shadow-lg">
            <span>{errorMessage}</span>
            <button
              onClick={loadInitialData}
              className="px-3 py-1 bg-rose-600 hover:bg-rose-500 rounded font-semibold text-white cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Step-by-Step Guided Incident Response Stepper */}
        <GuidedWorkflowStepper currentStep={workflowStep} />

        {/* KPI Metric Summary Cards */}
        <SummaryCards
          summary={summary}
          incidentCount={currentIncidentId ? 1 : 0}
          atRiskCount={blastRadius?.blast_radius_count || 0}
          actionsCount={auditLogs?.length || 0}
        />

        {/* Executive Incident Briefing (The 7 Plain-English Questions) */}
        {riskAssessment && (
          <IncidentExecutiveSummary
            incidentId={currentIncidentId}
            sourceAsset={selectedNode || { id: riskAssessment.asset_id, name: riskAssessment.asset_id }}
            incidentDescription={incidentDescription}
            riskAssessment={riskAssessment}
            blastRadius={blastRadius}
            recommendedStrategy={recommendedStrategy}
            onApplyRecommendation={handleOpenConfirmation}
            isExecuting={isExecuting}
            isApplied={activeStrategyType === (recommendedStrategy?.strategy_type || recommendedStrategy?.strategyType)}
          />
        )}

        {/* Datacenter Topology & Attack Propagation Graph */}
        <TopologyGraph
          nodes={topology?.nodes || []}
          edges={topology?.edges || []}
          selectedNode={selectedNode}
          onSelectNode={setSelectedNode}
          blastRadius={blastRadius}
          severedEdges={severedEdges}
          isolatedNodes={isolatedNodes}
        />

        {/* Attack Simulator, Scenarios & Risk Assessment */}
        <AttackSimulator
          nodes={topology?.nodes || []}
          scenarios={scenarios}
          selectedNode={selectedNode}
          onSimulate={handleCustomSimulate}
          onRunScenario={handleRunScenario}
          isSimulating={isSimulating}
          blastRadius={blastRadius}
          riskAssessment={riskAssessment}
        />

        {/* Multi-Strategy Containment Comparator */}
        <StrategyComparator
          strategies={strategies}
          onOpenConfirmation={handleOpenConfirmation}
          isExecuting={isExecuting}
          activeStrategyType={activeStrategyType}
          incidentId={currentIncidentId}
        />

        {/* Before / After Impact Minimization Benchmark Panel */}
        <BeforeAfterPanel comparisonData={beforeAfterData} />

        {/* Explainability Engine Reasoning Panel */}
        <ExplainabilityPanel
          explanation={explanation}
          sourceAsset={selectedNode?.id || riskAssessment?.asset_id}
        />

        {/* Immutable Audit Trail & Telemetry Stream */}
        <ContainmentLog auditLogs={auditLogs} events={events} />
      </main>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmContainment}
        strategy={pendingStrategy}
        targetAsset={selectedNode?.id || riskAssessment?.asset_id}
        isExecuting={isExecuting}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-[#070b14] py-4 text-center text-xs font-mono text-slate-500">
        ABRIX — Adaptive Blast-Radius Isolation Framework for Minimum-Impact Attack Containment in Hybrid Datacenters
      </footer>
    </div>
  );
}

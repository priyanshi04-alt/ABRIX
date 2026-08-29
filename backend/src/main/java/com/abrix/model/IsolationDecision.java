package com.abrix.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "isolation_decisions")
public class IsolationDecision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "decision_key", unique = true, nullable = false, length = 64)
    private String decisionKey;

    @Column(name = "scenario_key", length = 64)
    private String scenarioKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "strategy_type", nullable = false, length = 64)
    private ContainmentStrategyType strategyType;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "isolation_decision_nodes", joinColumns = @JoinColumn(name = "decision_id"))
    @Column(name = "node_key")
    private List<String> isolatedNodes = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "isolation_decision_edges", joinColumns = @JoinColumn(name = "decision_id"))
    @Column(name = "edge_key")
    private List<String> severedEdges = new ArrayList<>();

    @Column(name = "blast_radius_score", nullable = false)
    private double blastRadiusScore = 0.0;

    @Column(name = "service_disruption_index", nullable = false)
    private double serviceDisruptionIndex = 0.0;

    @Column(name = "connectivity_preservation_ratio", nullable = false)
    private double connectivityPreservationRatio = 1.0;

    @Column(name = "execution_time_ms")
    private long executionTimeMs = 0;

    @Column(columnDefinition = "TEXT")
    private String rationale;

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();

    public IsolationDecision() {}

    public IsolationDecision(String decisionKey, String scenarioKey, ContainmentStrategyType strategyType,
                             List<String> isolatedNodes, List<String> severedEdges,
                             double blastRadiusScore, double serviceDisruptionIndex,
                             double connectivityPreservationRatio, long executionTimeMs, String rationale) {
        this.decisionKey = decisionKey;
        this.scenarioKey = scenarioKey;
        this.strategyType = strategyType;
        this.isolatedNodes = isolatedNodes != null ? isolatedNodes : new ArrayList<>();
        this.severedEdges = severedEdges != null ? severedEdges : new ArrayList<>();
        this.blastRadiusScore = blastRadiusScore;
        this.serviceDisruptionIndex = serviceDisruptionIndex;
        this.connectivityPreservationRatio = connectivityPreservationRatio;
        this.executionTimeMs = executionTimeMs;
        this.rationale = rationale;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDecisionKey() { return decisionKey; }
    public void setDecisionKey(String decisionKey) { this.decisionKey = decisionKey; }

    public String getScenarioKey() { return scenarioKey; }
    public void setScenarioKey(String scenarioKey) { this.scenarioKey = scenarioKey; }

    public ContainmentStrategyType getStrategyType() { return strategyType; }
    public void setStrategyType(ContainmentStrategyType strategyType) { this.strategyType = strategyType; }

    public List<String> getIsolatedNodes() { return isolatedNodes; }
    public void setIsolatedNodes(List<String> isolatedNodes) { this.isolatedNodes = isolatedNodes; }

    public List<String> getSeveredEdges() { return severedEdges; }
    public void setSeveredEdges(List<String> severedEdges) { this.severedEdges = severedEdges; }

    public double getBlastRadiusScore() { return blastRadiusScore; }
    public void setBlastRadiusScore(double blastRadiusScore) { this.blastRadiusScore = blastRadiusScore; }

    public double getServiceDisruptionIndex() { return serviceDisruptionIndex; }
    public void setServiceDisruptionIndex(double serviceDisruptionIndex) { this.serviceDisruptionIndex = serviceDisruptionIndex; }

    public double getConnectivityPreservationRatio() { return connectivityPreservationRatio; }
    public void setConnectivityPreservationRatio(double connectivityPreservationRatio) { this.connectivityPreservationRatio = connectivityPreservationRatio; }

    public long getExecutionTimeMs() { return executionTimeMs; }
    public void setExecutionTimeMs(long executionTimeMs) { this.executionTimeMs = executionTimeMs; }

    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

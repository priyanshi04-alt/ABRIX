package com.abrix.dto;

import java.util.List;
import java.util.Map;

public class BlastRadiusResultDTO {
    private String entryPointNodeKey;
    private int evaluatedTtl;
    private List<String> reachableNodeKeys;
    private List<String> atRiskEdgeKeys;
    private List<String> threatenedCriticalNodeKeys;
    private double totalBlastRadiusScore;
    private double maxPathRiskScore;
    private Map<String, Integer> hopDistances;
    private Map<String, Double> nodeRiskScores;
    private String propagationAnalysis;

    public BlastRadiusResultDTO() {}

    public String getEntryPointNodeKey() { return entryPointNodeKey; }
    public void setEntryPointNodeKey(String entryPointNodeKey) { this.entryPointNodeKey = entryPointNodeKey; }

    public int getEvaluatedTtl() { return evaluatedTtl; }
    public void setEvaluatedTtl(int evaluatedTtl) { this.evaluatedTtl = evaluatedTtl; }

    public List<String> getReachableNodeKeys() { return reachableNodeKeys; }
    public void setReachableNodeKeys(List<String> reachableNodeKeys) { this.reachableNodeKeys = reachableNodeKeys; }

    public List<String> getAtRiskEdgeKeys() { return atRiskEdgeKeys; }
    public void setAtRiskEdgeKeys(List<String> atRiskEdgeKeys) { this.atRiskEdgeKeys = atRiskEdgeKeys; }

    public List<String> getThreatenedCriticalNodeKeys() { return threatenedCriticalNodeKeys; }
    public void setThreatenedCriticalNodeKeys(List<String> threatenedCriticalNodeKeys) { this.threatenedCriticalNodeKeys = threatenedCriticalNodeKeys; }

    public double getTotalBlastRadiusScore() { return totalBlastRadiusScore; }
    public void setTotalBlastRadiusScore(double totalBlastRadiusScore) { this.totalBlastRadiusScore = totalBlastRadiusScore; }

    public double getMaxPathRiskScore() { return maxPathRiskScore; }
    public void setMaxPathRiskScore(double maxPathRiskScore) { this.maxPathRiskScore = maxPathRiskScore; }

    public Map<String, Integer> getHopDistances() { return hopDistances; }
    public void setHopDistances(Map<String, Integer> hopDistances) { this.hopDistances = hopDistances; }

    public Map<String, Double> getNodeRiskScores() { return nodeRiskScores; }
    public void setNodeRiskScores(Map<String, Double> nodeRiskScores) { this.nodeRiskScores = nodeRiskScores; }

    public String getPropagationAnalysis() { return propagationAnalysis; }
    public void setPropagationAnalysis(String propagationAnalysis) { this.propagationAnalysis = propagationAnalysis; }
}

package com.abrix.dto;

public class TopologySummaryDTO {
    private int totalNodes;
    private int activeNodes;
    private int compromisedNodes;
    private int isolatedNodes;
    private int totalEdges;
    private int activeEdges;
    private int severedEdges;
    private double averageCriticality;
    private double overallRiskExposure;

    public TopologySummaryDTO() {}

    public int getTotalNodes() { return totalNodes; }
    public void setTotalNodes(int totalNodes) { this.totalNodes = totalNodes; }

    public int getActiveNodes() { return activeNodes; }
    public void setActiveNodes(int activeNodes) { this.activeNodes = activeNodes; }

    public int getCompromisedNodes() { return compromisedNodes; }
    public void setCompromisedNodes(int compromisedNodes) { this.compromisedNodes = compromisedNodes; }

    public int getIsolatedNodes() { return isolatedNodes; }
    public void setIsolatedNodes(int isolatedNodes) { this.isolatedNodes = isolatedNodes; }

    public int getTotalEdges() { return totalEdges; }
    public void setTotalEdges(int totalEdges) { this.totalEdges = totalEdges; }

    public int getActiveEdges() { return activeEdges; }
    public void setActiveEdges(int activeEdges) { this.activeEdges = activeEdges; }

    public int getSeveredEdges() { return severedEdges; }
    public void setSeveredEdges(int severedEdges) { this.severedEdges = severedEdges; }

    public double getAverageCriticality() { return averageCriticality; }
    public void setAverageCriticality(double averageCriticality) { this.averageCriticality = averageCriticality; }

    public double getOverallRiskExposure() { return overallRiskExposure; }
    public void setOverallRiskExposure(double overallRiskExposure) { this.overallRiskExposure = overallRiskExposure; }
}

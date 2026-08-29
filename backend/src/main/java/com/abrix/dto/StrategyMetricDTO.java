package com.abrix.dto;

import com.abrix.model.ContainmentStrategyType;
import java.util.List;

public class StrategyMetricDTO {
    private ContainmentStrategyType strategyType;
    private String strategyName;
    private List<String> isolatedNodeKeys;
    private List<String> severedEdgeKeys;
    private double blastRadiusContainedPercentage;
    private double serviceDisruptionIndex; // 0.0 (none) to 1.0 (total)
    private double connectivityPreservationRatio; // 0.0 to 1.0 (1.0 = 100% healthy traffic kept)
    private double totalObjectiveLoss;
    private long executionTimeMs;
    private String rationale;
    private boolean recommended;

    public StrategyMetricDTO() {}

    public ContainmentStrategyType getStrategyType() { return strategyType; }
    public void setStrategyType(ContainmentStrategyType strategyType) { this.strategyType = strategyType; }

    public String getStrategyName() { return strategyName; }
    public void setStrategyName(String strategyName) { this.strategyName = strategyName; }

    public List<String> getIsolatedNodeKeys() { return isolatedNodeKeys; }
    public void setIsolatedNodeKeys(List<String> isolatedNodeKeys) { this.isolatedNodeKeys = isolatedNodeKeys; }

    public List<String> getSeveredEdgeKeys() { return severedEdgeKeys; }
    public void setSeveredEdgeKeys(List<String> severedEdgeKeys) { this.severedEdgeKeys = severedEdgeKeys; }

    public double getBlastRadiusContainedPercentage() { return blastRadiusContainedPercentage; }
    public void setBlastRadiusContainedPercentage(double blastRadiusContainedPercentage) { this.blastRadiusContainedPercentage = blastRadiusContainedPercentage; }

    public double getServiceDisruptionIndex() { return serviceDisruptionIndex; }
    public void setServiceDisruptionIndex(double serviceDisruptionIndex) { this.serviceDisruptionIndex = serviceDisruptionIndex; }

    public double getConnectivityPreservationRatio() { return connectivityPreservationRatio; }
    public void setConnectivityPreservationRatio(double connectivityPreservationRatio) { this.connectivityPreservationRatio = connectivityPreservationRatio; }

    public double getTotalObjectiveLoss() { return totalObjectiveLoss; }
    public void setTotalObjectiveLoss(double totalObjectiveLoss) { this.totalObjectiveLoss = totalObjectiveLoss; }

    public long getExecutionTimeMs() { return executionTimeMs; }
    public void setExecutionTimeMs(long executionTimeMs) { this.executionTimeMs = executionTimeMs; }

    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }

    public boolean isRecommended() { return recommended; }
    public void setRecommended(boolean recommended) { this.recommended = recommended; }
}

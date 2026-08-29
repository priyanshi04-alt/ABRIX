package com.abrix.dto;

import java.util.List;

public class ContainmentEvaluationResponseDTO {
    private String scenarioKey;
    private String entryPointNodeKey;
    private BlastRadiusResultDTO blastRadius;
    private StrategyMetricDTO recommendedStrategy;
    private List<StrategyMetricDTO> allEvaluatedStrategies;

    public ContainmentEvaluationResponseDTO() {}

    public ContainmentEvaluationResponseDTO(String scenarioKey, String entryPointNodeKey,
                                           BlastRadiusResultDTO blastRadius,
                                           StrategyMetricDTO recommendedStrategy,
                                           List<StrategyMetricDTO> allEvaluatedStrategies) {
        this.scenarioKey = scenarioKey;
        this.entryPointNodeKey = entryPointNodeKey;
        this.blastRadius = blastRadius;
        this.recommendedStrategy = recommendedStrategy;
        this.allEvaluatedStrategies = allEvaluatedStrategies;
    }

    public String getScenarioKey() { return scenarioKey; }
    public void setScenarioKey(String scenarioKey) { this.scenarioKey = scenarioKey; }

    public String getEntryPointNodeKey() { return entryPointNodeKey; }
    public void setEntryPointNodeKey(String entryPointNodeKey) { this.entryPointNodeKey = entryPointNodeKey; }

    public BlastRadiusResultDTO getBlastRadius() { return blastRadius; }
    public void setBlastRadius(BlastRadiusResultDTO blastRadius) { this.blastRadius = blastRadius; }

    public StrategyMetricDTO getRecommendedStrategy() { return recommendedStrategy; }
    public void setRecommendedStrategy(StrategyMetricDTO recommendedStrategy) { this.recommendedStrategy = recommendedStrategy; }

    public List<StrategyMetricDTO> getAllEvaluatedStrategies() { return allEvaluatedStrategies; }
    public void setAllEvaluatedStrategies(List<StrategyMetricDTO> allEvaluatedStrategies) { this.allEvaluatedStrategies = allEvaluatedStrategies; }
}

package com.abrix.dto;

import java.util.List;

public class ContainmentStrategyComparisonDTO {
    private String scenarioKey;
    private String entryPointNodeKey;
    private List<StrategyMetricDTO> strategies;

    public ContainmentStrategyComparisonDTO() {}

    public ContainmentStrategyComparisonDTO(String scenarioKey, String entryPointNodeKey, List<StrategyMetricDTO> strategies) {
        this.scenarioKey = scenarioKey;
        this.entryPointNodeKey = entryPointNodeKey;
        this.strategies = strategies;
    }

    public String getScenarioKey() { return scenarioKey; }
    public void setScenarioKey(String scenarioKey) { this.scenarioKey = scenarioKey; }

    public String getEntryPointNodeKey() { return entryPointNodeKey; }
    public void setEntryPointNodeKey(String entryPointNodeKey) { this.entryPointNodeKey = entryPointNodeKey; }

    public List<StrategyMetricDTO> getStrategies() { return strategies; }
    public void setStrategies(List<StrategyMetricDTO> strategies) { this.strategies = strategies; }
}

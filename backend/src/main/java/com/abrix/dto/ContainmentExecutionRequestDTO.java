package com.abrix.dto;

import com.abrix.model.ContainmentStrategyType;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class ContainmentExecutionRequestDTO {
    private String scenarioKey;

    @NotNull
    private ContainmentStrategyType strategyType;

    private List<String> targetNodeKeys;
    private List<String> targetEdgeKeys;
    private String rationale;

    public ContainmentExecutionRequestDTO() {}

    public String getScenarioKey() { return scenarioKey; }
    public void setScenarioKey(String scenarioKey) { this.scenarioKey = scenarioKey; }

    public ContainmentStrategyType getStrategyType() { return strategyType; }
    public void setStrategyType(ContainmentStrategyType strategyType) { this.strategyType = strategyType; }

    public List<String> getTargetNodeKeys() { return targetNodeKeys; }
    public void setTargetNodeKeys(List<String> targetNodeKeys) { this.targetNodeKeys = targetNodeKeys; }

    public List<String> getTargetEdgeKeys() { return targetEdgeKeys; }
    public void setTargetEdgeKeys(List<String> targetEdgeKeys) { this.targetEdgeKeys = targetEdgeKeys; }

    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }
}

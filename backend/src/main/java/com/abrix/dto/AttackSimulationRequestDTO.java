package com.abrix.dto;

import com.abrix.model.AttackType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AttackSimulationRequestDTO {
    @NotBlank
    private String entryPointNodeKey;

    @NotNull
    private AttackType attackType = AttackType.LATERAL_MOVEMENT;

    private int propagationTtl = 3;
    private double exploitabilityThreshold = 0.2;
    private String scenarioName;
    private String description;

    public AttackSimulationRequestDTO() {}

    public String getEntryPointNodeKey() { return entryPointNodeKey; }
    public void setEntryPointNodeKey(String entryPointNodeKey) { this.entryPointNodeKey = entryPointNodeKey; }

    public AttackType getAttackType() { return attackType; }
    public void setAttackType(AttackType attackType) { this.attackType = attackType; }

    public int getPropagationTtl() { return propagationTtl; }
    public void setPropagationTtl(int propagationTtl) { this.propagationTtl = propagationTtl; }

    public double getExploitabilityThreshold() { return exploitabilityThreshold; }
    public void setExploitabilityThreshold(double exploitabilityThreshold) { this.exploitabilityThreshold = exploitabilityThreshold; }

    public String getScenarioName() { return scenarioName; }
    public void setScenarioName(String scenarioName) { this.scenarioName = scenarioName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}

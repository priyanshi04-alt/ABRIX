package com.abrix.dto;

import com.abrix.model.ContainmentStrategyType;
import jakarta.validation.constraints.NotBlank;

public class ContainmentEvaluationRequestDTO {
    @NotBlank
    private String entryPointNodeKey;
    private String scenarioKey;
    private ContainmentStrategyType preferredStrategy;
    private double alphaSecurityWeight = 0.60;
    private double betaDisruptionWeight = 0.30;
    private double gammaCostWeight = 0.10;
    private int propagationTtl = 3;

    public ContainmentEvaluationRequestDTO() {}

    public String getEntryPointNodeKey() { return entryPointNodeKey; }
    public void setEntryPointNodeKey(String entryPointNodeKey) { this.entryPointNodeKey = entryPointNodeKey; }

    public String getScenarioKey() { return scenarioKey; }
    public void setScenarioKey(String scenarioKey) { this.scenarioKey = scenarioKey; }

    public ContainmentStrategyType getPreferredStrategy() { return preferredStrategy; }
    public void setPreferredStrategy(ContainmentStrategyType preferredStrategy) { this.preferredStrategy = preferredStrategy; }

    public double getAlphaSecurityWeight() { return alphaSecurityWeight; }
    public void setAlphaSecurityWeight(double alphaSecurityWeight) { this.alphaSecurityWeight = alphaSecurityWeight; }

    public double getBetaDisruptionWeight() { return betaDisruptionWeight; }
    public void setBetaDisruptionWeight(double betaDisruptionWeight) { this.betaDisruptionWeight = betaDisruptionWeight; }

    public double getGammaCostWeight() { return gammaCostWeight; }
    public void setGammaCostWeight(double gammaCostWeight) { this.gammaCostWeight = gammaCostWeight; }

    public int getPropagationTtl() { return propagationTtl; }
    public void setPropagationTtl(int propagationTtl) { this.propagationTtl = propagationTtl; }
}

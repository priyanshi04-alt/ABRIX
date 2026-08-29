package com.abrix.algorithm;

import com.abrix.dto.StrategyMetricDTO;
import com.abrix.model.ContainmentStrategyType;

public interface ContainmentStrategy {
    ContainmentStrategyType getType();
    String getName();
    StrategyMetricDTO evaluate(ContainmentContext context);
}

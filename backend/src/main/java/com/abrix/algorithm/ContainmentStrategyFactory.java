package com.abrix.algorithm;

import com.abrix.model.ContainmentStrategyType;
import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Component
public class ContainmentStrategyFactory {

    private final Map<ContainmentStrategyType, ContainmentStrategy> strategyMap = new EnumMap<>(ContainmentStrategyType.class);

    public ContainmentStrategyFactory(List<ContainmentStrategy> strategies) {
        for (ContainmentStrategy strategy : strategies) {
            strategyMap.put(strategy.getType(), strategy);
        }
    }

    public ContainmentStrategy getStrategy(ContainmentStrategyType type) {
        ContainmentStrategy strategy = strategyMap.get(type);
        if (strategy == null) {
            throw new IllegalArgumentException("Unknown containment strategy type: " + type);
        }
        return strategy;
    }

    public List<ContainmentStrategy> getAllStrategies() {
        return List.copyOf(strategyMap.values());
    }
}

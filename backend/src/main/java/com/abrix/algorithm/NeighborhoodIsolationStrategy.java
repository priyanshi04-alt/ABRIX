package com.abrix.algorithm;

import com.abrix.dto.StrategyMetricDTO;
import com.abrix.model.ContainmentStrategyType;
import com.abrix.model.DatacenterNode;
import com.abrix.model.NetworkEdge;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

@Component
public class NeighborhoodIsolationStrategy implements ContainmentStrategy {

    @Override
    public ContainmentStrategyType getType() {
        return ContainmentStrategyType.NEIGHBORHOOD_ISOLATION;
    }

    @Override
    public String getName() {
        return "Neighborhood Boundary Isolation (1-Hop Perimeter Quarantine)";
    }

    @Override
    public StrategyMetricDTO evaluate(ContainmentContext context) {
        long startTime = System.currentTimeMillis();
        String entryKey = context.getEntryPointNodeKey();

        Set<String> quarantinedNodes = new LinkedHashSet<>();
        quarantinedNodes.add(entryKey);

        // Find 1-hop outgoing neighbors
        List<NetworkEdge> directOutgoing = context.getEdges().stream()
                .filter(e -> e.getSourceNodeKey().equals(entryKey))
                .collect(Collectors.toList());

        for (NetworkEdge edge : directOutgoing) {
            quarantinedNodes.add(edge.getTargetNodeKey());
        }

        // Sever all edges incident to the entire neighborhood
        List<NetworkEdge> neighborhoodEdges = context.getEdges().stream()
                .filter(e -> quarantinedNodes.contains(e.getSourceNodeKey()) || quarantinedNodes.contains(e.getTargetNodeKey()))
                .collect(Collectors.toList());

        List<String> severedEdgeKeys = neighborhoodEdges.stream().map(NetworkEdge::getEdgeKey).collect(Collectors.toList());
        List<String> isolatedNodeKeys = new ArrayList<>(quarantinedNodes);

        double totalBandwidth = context.getEdges().stream().mapToDouble(NetworkEdge::getBandwidthCost).sum();
        double severedBandwidth = neighborhoodEdges.stream().mapToDouble(NetworkEdge::getBandwidthCost).sum();

        double disruptionIndex = totalBandwidth > 0 ? Math.min(1.0, (severedBandwidth / totalBandwidth) * 1.3) : 0.7;
        double connectivityPreservationRatio = Math.max(0.0, 1.0 - disruptionIndex);
        double blastRadiusContained = 100.0;

        double residualRisk = 0.0;
        double cost = (isolatedNodeKeys.size() * 0.4) + (severedEdgeKeys.size() * 0.15);
        double totalLoss = (context.getAlphaSecurityWeight() * residualRisk)
                + (context.getBetaDisruptionWeight() * disruptionIndex * 100.0)
                + (context.getGammaCostWeight() * cost * 10.0);

        long execTime = System.currentTimeMillis() - startTime;

        StrategyMetricDTO metric = new StrategyMetricDTO();
        metric.setStrategyType(getType());
        metric.setStrategyName(getName());
        metric.setIsolatedNodeKeys(isolatedNodeKeys);
        metric.setSeveredEdgeKeys(severedEdgeKeys);
        metric.setBlastRadiusContainedPercentage(blastRadiusContained);
        metric.setServiceDisruptionIndex(Math.round(disruptionIndex * 1000.0) / 1000.0);
        metric.setConnectivityPreservationRatio(Math.round(connectivityPreservationRatio * 1000.0) / 1000.0);
        metric.setTotalObjectiveLoss(Math.round(totalLoss * 100.0) / 100.0);
        metric.setExecutionTimeMs(execTime);
        metric.setRecommended(false);
        metric.setRationale("Quarantines Patient Zero and all direct adjacent peers. High confidence containment, but severely impairs whole subsystem availability.");

        return metric;
    }
}

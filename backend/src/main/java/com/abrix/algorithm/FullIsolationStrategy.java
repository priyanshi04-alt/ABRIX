package com.abrix.algorithm;

import com.abrix.dto.StrategyMetricDTO;
import com.abrix.model.ContainmentStrategyType;
import com.abrix.model.DatacenterNode;
import com.abrix.model.NetworkEdge;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class FullIsolationStrategy implements ContainmentStrategy {

    @Override
    public ContainmentStrategyType getType() {
        return ContainmentStrategyType.FULL_ISOLATION;
    }

    @Override
    public String getName() {
        return "Baseline Full Quarantine (Traditional Coarse-Grained)";
    }

    @Override
    public StrategyMetricDTO evaluate(ContainmentContext context) {
        long startTime = System.currentTimeMillis();
        String entryKey = context.getEntryPointNodeKey();

        // Sever ALL incident edges (incoming + outgoing)
        List<NetworkEdge> incidentEdges = context.getEdges().stream()
                .filter(e -> e.getSourceNodeKey().equals(entryKey) || e.getTargetNodeKey().equals(entryKey))
                .collect(Collectors.toList());

        List<String> severedEdgeKeys = incidentEdges.stream().map(NetworkEdge::getEdgeKey).collect(Collectors.toList());
        List<String> isolatedNodeKeys = Collections.singletonList(entryKey);

        // Compute disruption index: Total bandwidth of severed edges / Total bandwidth in network
        double totalBandwidth = context.getEdges().stream().mapToDouble(NetworkEdge::getBandwidthCost).sum();
        double severedBandwidth = incidentEdges.stream().mapToDouble(NetworkEdge::getBandwidthCost).sum();

        double disruptionIndex = totalBandwidth > 0 ? (severedBandwidth / totalBandwidth) : 0.5;
        // Node criticality penalty
        DatacenterNode node = context.getNodeMap().get(entryKey);
        if (node != null) {
            disruptionIndex = Math.min(1.0, disruptionIndex + (node.getCriticalityScore() * 0.4));
        }

        double connectivityPreservationRatio = Math.max(0.0, 1.0 - disruptionIndex);
        double blastRadiusContained = 100.0; // Directly contained by killing the source

        // Objective Loss = alpha * ResidualRisk + beta * Disruption + gamma * Cost
        double residualRisk = 0.0; // 0 residual risk since fully severed
        double cost = (isolatedNodeKeys.size() * 0.2) + (severedEdgeKeys.size() * 0.1);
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
        metric.setRationale("Traditional SOC approach: Severs all ingress and egress links to Patient Zero. High collateral damage on interconnected services.");

        return metric;
    }
}

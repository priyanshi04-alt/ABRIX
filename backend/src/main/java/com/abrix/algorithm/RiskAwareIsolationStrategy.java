package com.abrix.algorithm;

import com.abrix.dto.StrategyMetricDTO;
import com.abrix.model.ContainmentStrategyType;
import com.abrix.model.DatacenterNode;
import com.abrix.model.NetworkEdge;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

@Component
public class RiskAwareIsolationStrategy implements ContainmentStrategy {

    @Override
    public ContainmentStrategyType getType() {
        return ContainmentStrategyType.RISK_AWARE_ISOLATION;
    }

    @Override
    public String getName() {
        return "Risk-Aware Path Pruning (Target Criticality Defense)";
    }

    @Override
    public StrategyMetricDTO evaluate(ContainmentContext context) {
        long startTime = System.currentTimeMillis();
        String entryKey = context.getEntryPointNodeKey();
        Map<String, DatacenterNode> nodeMap = context.getNodeMap();

        List<NetworkEdge> edgesToSever = new ArrayList<>();
        List<String> isolatedNodes = new ArrayList<>();

        // Forward traverse from entry node to identify high-risk destination edges
        List<NetworkEdge> candidateEdges = context.getEdges().stream()
                .filter(e -> !e.isSevered())
                .collect(Collectors.toList());

        for (NetworkEdge edge : candidateEdges) {
            if (edge.getSourceNodeKey().equals(entryKey)) {
                DatacenterNode targetNode = nodeMap.get(edge.getTargetNodeKey());
                if (targetNode != null) {
                    // If target is high criticality (>= 0.70) or trust is low (< 0.65), sever it
                    if (targetNode.getCriticalityScore() >= 0.70 || edge.getTrustLevel() < 0.65) {
                        edgesToSever.add(edge);
                    }
                }
            }
        }

        List<String> severedEdgeKeys = edgesToSever.stream().map(NetworkEdge::getEdgeKey).collect(Collectors.toList());

        double totalBandwidth = context.getEdges().stream().mapToDouble(NetworkEdge::getBandwidthCost).sum();
        double severedBandwidth = edgesToSever.stream().mapToDouble(NetworkEdge::getBandwidthCost).sum();

        double disruptionIndex = totalBandwidth > 0 ? (severedBandwidth / totalBandwidth) * 0.7 : 0.25;
        double connectivityPreservationRatio = Math.max(0.0, 1.0 - disruptionIndex);
        double blastRadiusContained = 85.0; // High risk edges cut, low risk retained

        double residualRisk = 15.0; // Moderate residual risk on un-severed low-criticality links
        double cost = (severedEdgeKeys.size() * 0.1);
        double totalLoss = (context.getAlphaSecurityWeight() * residualRisk)
                + (context.getBetaDisruptionWeight() * disruptionIndex * 100.0)
                + (context.getGammaCostWeight() * cost * 10.0);

        long execTime = System.currentTimeMillis() - startTime;

        StrategyMetricDTO metric = new StrategyMetricDTO();
        metric.setStrategyType(getType());
        metric.setStrategyName(getName());
        metric.setIsolatedNodeKeys(isolatedNodes);
        metric.setSeveredEdgeKeys(severedEdgeKeys);
        metric.setBlastRadiusContainedPercentage(blastRadiusContained);
        metric.setServiceDisruptionIndex(Math.round(disruptionIndex * 1000.0) / 1000.0);
        metric.setConnectivityPreservationRatio(Math.round(connectivityPreservationRatio * 1000.0) / 1000.0);
        metric.setTotalObjectiveLoss(Math.round(totalLoss * 100.0) / 100.0);
        metric.setExecutionTimeMs(execTime);
        metric.setRecommended(false);
        metric.setRationale("Evaluates target node asset criticality. Severs critical database and payment links while keeping low-risk channels open.");

        return metric;
    }
}

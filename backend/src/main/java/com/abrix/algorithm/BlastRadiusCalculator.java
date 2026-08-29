package com.abrix.algorithm;

import com.abrix.dto.BlastRadiusResultDTO;
import com.abrix.model.DatacenterNode;
import com.abrix.model.NetworkEdge;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

@Component
public class BlastRadiusCalculator {

    public BlastRadiusResultDTO calculateBlastRadius(ContainmentContext context) {
        String entryKey = context.getEntryPointNodeKey();
        int maxTtl = context.getPropagationTtl();
        Map<String, DatacenterNode> nodeMap = context.getNodeMap();
        List<NetworkEdge> activeEdges = context.getEdges().stream()
                .filter(e -> !e.isSevered())
                .collect(Collectors.toList());

        // Build adjacency list for forward traversal
        Map<String, List<NetworkEdge>> outgoingEdges = new HashMap<>();
        for (NetworkEdge edge : activeEdges) {
            outgoingEdges.computeIfAbsent(edge.getSourceNodeKey(), k -> new ArrayList<>()).add(edge);
        }

        Set<String> reachableNodes = new LinkedHashSet<>();
        Set<String> atRiskEdges = new LinkedHashSet<>();
        Map<String, Integer> hopDistances = new HashMap<>();
        Map<String, Double> nodeRiskScores = new HashMap<>();
        List<String> threatenedCriticalNodes = new ArrayList<>();

        if (!nodeMap.containsKey(entryKey)) {
            BlastRadiusResultDTO empty = new BlastRadiusResultDTO();
            empty.setEntryPointNodeKey(entryKey);
            empty.setEvaluatedTtl(maxTtl);
            empty.setReachableNodeKeys(Collections.emptyList());
            empty.setAtRiskEdgeKeys(Collections.emptyList());
            empty.setThreatenedCriticalNodeKeys(Collections.emptyList());
            empty.setTotalBlastRadiusScore(0.0);
            empty.setHopDistances(Collections.emptyMap());
            empty.setNodeRiskScores(Collections.emptyMap());
            empty.setPropagationAnalysis("Entry point node not found in topology.");
            return empty;
        }

        // BFS / Dijkstra traversal up to TTL
        Queue<String> queue = new LinkedList<>();
        queue.add(entryKey);
        hopDistances.put(entryKey, 0);
        reachableNodes.add(entryKey);

        DatacenterNode entryNode = nodeMap.get(entryKey);
        double initialRisk = entryNode.getCriticalityScore() * Math.max(0.5, entryNode.getVulnerabilityScore());
        nodeRiskScores.put(entryKey, initialRisk);

        double totalScore = initialRisk;
        double maxRisk = initialRisk;

        while (!queue.isEmpty()) {
            String current = queue.poll();
            int currentHop = hopDistances.get(current);

            if (currentHop >= maxTtl) {
                continue;
            }

            List<NetworkEdge> neighbors = outgoingEdges.getOrDefault(current, Collections.emptyList());
            for (NetworkEdge edge : neighbors) {
                String targetKey = edge.getTargetNodeKey();
                atRiskEdges.add(edge.getEdgeKey());

                DatacenterNode targetNode = nodeMap.get(targetKey);
                if (targetNode == null) continue;

                // Path exploitability factor = (1 - trust) * vulnScore * criticality
                double exploitability = (1.0 - (edge.getTrustLevel() * 0.5)) * Math.max(0.2, targetNode.getVulnerabilityScore());
                double pathRisk = exploitability * targetNode.getCriticalityScore() * Math.pow(0.85, currentHop);

                if (!hopDistances.containsKey(targetKey)) {
                    hopDistances.put(targetKey, currentHop + 1);
                    reachableNodes.add(targetKey);
                    nodeRiskScores.put(targetKey, pathRisk);
                    totalScore += pathRisk;
                    maxRisk = Math.max(maxRisk, pathRisk);

                    if (targetNode.getCriticalityScore() >= 0.75) {
                        threatenedCriticalNodes.add(targetKey);
                    }

                    queue.add(targetKey);
                } else {
                    // Update max risk if alternative path has higher exposure
                    double existingRisk = nodeRiskScores.getOrDefault(targetKey, 0.0);
                    if (pathRisk > existingRisk) {
                        nodeRiskScores.put(targetKey, pathRisk);
                    }
                }
            }
        }

        BlastRadiusResultDTO result = new BlastRadiusResultDTO();
        result.setEntryPointNodeKey(entryKey);
        result.setEvaluatedTtl(maxTtl);
        result.setReachableNodeKeys(new ArrayList<>(reachableNodes));
        result.setAtRiskEdgeKeys(new ArrayList<>(atRiskEdges));
        result.setThreatenedCriticalNodeKeys(threatenedCriticalNodes);
        result.setTotalBlastRadiusScore(Math.round(totalScore * 100.0) / 100.0);
        result.setMaxPathRiskScore(Math.round(maxRisk * 100.0) / 100.0);
        result.setHopDistances(hopDistances);
        result.setNodeRiskScores(nodeRiskScores);
        result.setPropagationAnalysis(String.format(
                "Attack from %s reaches %d downstream nodes across %d hops threatening %d critical infrastructure assets.",
                entryKey, reachableNodes.size(), maxTtl, threatenedCriticalNodes.size()
        ));

        return result;
    }
}

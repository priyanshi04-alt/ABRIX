package com.abrix.algorithm;

import com.abrix.model.DatacenterNode;
import com.abrix.model.NetworkEdge;
import com.abrix.model.Zone;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public class ContainmentContext {
    private final List<DatacenterNode> nodes;
    private final List<NetworkEdge> edges;
    private final List<Zone> zones;
    private final String entryPointNodeKey;
    private final String scenarioKey;
    private final int propagationTtl;
    private final double alphaSecurityWeight;
    private final double betaDisruptionWeight;
    private final double gammaCostWeight;

    private final Map<String, DatacenterNode> nodeMap;
    private final Map<String, Zone> zoneMap;

    public ContainmentContext(List<DatacenterNode> nodes, List<NetworkEdge> edges, List<Zone> zones,
                              String entryPointNodeKey, String scenarioKey, int propagationTtl,
                              double alphaSecurityWeight, double betaDisruptionWeight, double gammaCostWeight) {
        this.nodes = nodes;
        this.edges = edges;
        this.zones = zones;
        this.entryPointNodeKey = entryPointNodeKey;
        this.scenarioKey = scenarioKey;
        this.propagationTtl = propagationTtl > 0 ? propagationTtl : 3;
        this.alphaSecurityWeight = alphaSecurityWeight;
        this.betaDisruptionWeight = betaDisruptionWeight;
        this.gammaCostWeight = gammaCostWeight;

        this.nodeMap = nodes.stream().collect(Collectors.toMap(DatacenterNode::getNodeKey, Function.identity(), (a, b) -> a));
        this.zoneMap = zones.stream().collect(Collectors.toMap(Zone::getZoneKey, Function.identity(), (a, b) -> a));
    }

    public List<DatacenterNode> getNodes() { return nodes; }
    public List<NetworkEdge> getEdges() { return edges; }
    public List<Zone> getZones() { return zones; }
    public String getEntryPointNodeKey() { return entryPointNodeKey; }
    public String getScenarioKey() { return scenarioKey; }
    public int getPropagationTtl() { return propagationTtl; }
    public double getAlphaSecurityWeight() { return alphaSecurityWeight; }
    public double getBetaDisruptionWeight() { return betaDisruptionWeight; }
    public double getGammaCostWeight() { return gammaCostWeight; }
    public Map<String, DatacenterNode> getNodeMap() { return nodeMap; }
    public Map<String, Zone> getZoneMap() { return zoneMap; }

    public DatacenterNode getEntryPointNode() {
        return nodeMap.get(entryPointNodeKey);
    }
}

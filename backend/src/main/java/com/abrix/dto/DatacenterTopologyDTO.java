package com.abrix.dto;

import com.abrix.model.DatacenterNode;
import com.abrix.model.NetworkEdge;
import com.abrix.model.Zone;
import java.util.List;

public class DatacenterTopologyDTO {
    private List<DatacenterNode> nodes;
    private List<NetworkEdge> edges;
    private List<Zone> zones;
    private TopologySummaryDTO summary;

    public DatacenterTopologyDTO() {}

    public DatacenterTopologyDTO(List<DatacenterNode> nodes, List<NetworkEdge> edges, List<Zone> zones, TopologySummaryDTO summary) {
        this.nodes = nodes;
        this.edges = edges;
        this.zones = zones;
        this.summary = summary;
    }

    public List<DatacenterNode> getNodes() { return nodes; }
    public void setNodes(List<DatacenterNode> nodes) { this.nodes = nodes; }

    public List<NetworkEdge> getEdges() { return edges; }
    public void setEdges(List<NetworkEdge> edges) { this.edges = edges; }

    public List<Zone> getZones() { return zones; }
    public void setZones(List<Zone> zones) { this.zones = zones; }

    public TopologySummaryDTO getSummary() { return summary; }
    public void setSummary(TopologySummaryDTO summary) { this.summary = summary; }
}

package com.abrix.service;

import com.abrix.dto.DatacenterTopologyDTO;
import com.abrix.dto.TopologySummaryDTO;
import com.abrix.model.DatacenterNode;
import com.abrix.model.NetworkEdge;
import com.abrix.model.NodeStatus;
import com.abrix.model.Zone;
import com.abrix.repository.DatacenterNodeRepository;
import com.abrix.repository.NetworkEdgeRepository;
import com.abrix.repository.ZoneRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Service
public class TopologyService {

    private final DatacenterNodeRepository nodeRepository;
    private final NetworkEdgeRepository edgeRepository;
    private final ZoneRepository zoneRepository;

    public TopologyService(DatacenterNodeRepository nodeRepository,
                           NetworkEdgeRepository edgeRepository,
                           ZoneRepository zoneRepository) {
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
        this.zoneRepository = zoneRepository;
    }

    public DatacenterTopologyDTO getFullTopology() {
        List<DatacenterNode> nodes = nodeRepository.findAll();
        List<NetworkEdge> edges = edgeRepository.findAll();
        List<Zone> zones = zoneRepository.findAll();
        TopologySummaryDTO summary = calculateSummary(nodes, edges);

        return new DatacenterTopologyDTO(nodes, edges, zones, summary);
    }

    public List<DatacenterNode> getAllNodes() {
        return nodeRepository.findAll();
    }

    public Optional<DatacenterNode> getNodeByKey(String nodeKey) {
        return nodeRepository.findByNodeKey(nodeKey);
    }

    public List<NetworkEdge> getAllEdges() {
        return edgeRepository.findAll();
    }

    public List<Zone> getAllZones() {
        return zoneRepository.findAll();
    }

    public TopologySummaryDTO getTopologySummary() {
        List<DatacenterNode> nodes = nodeRepository.findAll();
        List<NetworkEdge> edges = edgeRepository.findAll();
        return calculateSummary(nodes, edges);
    }

    @Transactional
    public void resetTopology() {
        List<DatacenterNode> nodes = nodeRepository.findAll();
        for (DatacenterNode node : nodes) {
            node.setCompromised(false);
            node.setIsIsolated(false);
            node.setStatus(NodeStatus.ACTIVE);
            node.setUpdatedAt(Instant.now());
        }
        nodeRepository.saveAll(nodes);

        List<NetworkEdge> edges = edgeRepository.findAll();
        for (NetworkEdge edge : edges) {
            edge.setSevered(false);
        }
        edgeRepository.saveAll(edges);
    }

    private TopologySummaryDTO calculateSummary(List<DatacenterNode> nodes, List<NetworkEdge> edges) {
        TopologySummaryDTO summary = new TopologySummaryDTO();
        summary.setTotalNodes(nodes.size());

        int activeNodes = 0;
        int compromisedNodes = 0;
        int isolatedNodes = 0;
        double totalCriticality = 0.0;
        double totalRiskExposure = 0.0;

        for (DatacenterNode node : nodes) {
            if (node.isCompromised()) compromisedNodes++;
            if (node.isIsolated()) isolatedNodes++;
            if (node.getStatus() == NodeStatus.ACTIVE) activeNodes++;
            totalCriticality += node.getCriticalityScore();
            if (node.isCompromised()) {
                totalRiskExposure += node.getCriticalityScore() * node.getVulnerabilityScore();
            }
        }

        int severedEdges = (int) edges.stream().filter(NetworkEdge::isSevered).count();
        int activeEdges = edges.size() - severedEdges;

        summary.setActiveNodes(activeNodes);
        summary.setCompromisedNodes(compromisedNodes);
        summary.setIsolatedNodes(isolatedNodes);
        summary.setTotalEdges(edges.size());
        summary.setActiveEdges(activeEdges);
        summary.setSeveredEdges(severedEdges);
        summary.setAverageCriticality(nodes.isEmpty() ? 0.0 : Math.round((totalCriticality / nodes.size()) * 100.0) / 100.0);
        summary.setOverallRiskExposure(Math.round(totalRiskExposure * 100.0) / 100.0);

        return summary;
    }
}

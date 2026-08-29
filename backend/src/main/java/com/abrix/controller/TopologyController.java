package com.abrix.controller;

import com.abrix.dto.DatacenterTopologyDTO;
import com.abrix.dto.TopologySummaryDTO;
import com.abrix.model.DatacenterNode;
import com.abrix.model.NetworkEdge;
import com.abrix.model.Zone;
import com.abrix.service.TopologyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/topology")
@CrossOrigin(origins = "*")
public class TopologyController {

    private final TopologyService topologyService;

    public TopologyController(TopologyService topologyService) {
        this.topologyService = topologyService;
    }

    @GetMapping
    public ResponseEntity<DatacenterTopologyDTO> getFullTopology() {
        return ResponseEntity.ok(topologyService.getFullTopology());
    }

    @GetMapping("/nodes")
    public ResponseEntity<List<DatacenterNode>> getNodes() {
        return ResponseEntity.ok(topologyService.getAllNodes());
    }

    @GetMapping("/edges")
    public ResponseEntity<List<NetworkEdge>> getEdges() {
        return ResponseEntity.ok(topologyService.getAllEdges());
    }

    @GetMapping("/zones")
    public ResponseEntity<List<Zone>> getZones() {
        return ResponseEntity.ok(topologyService.getAllZones());
    }

    @GetMapping("/summary")
    public ResponseEntity<TopologySummaryDTO> getSummary() {
        return ResponseEntity.ok(topologyService.getTopologySummary());
    }

    @PostMapping("/reset")
    public ResponseEntity<Map<String, String>> resetTopology() {
        topologyService.resetTopology();
        return ResponseEntity.ok(Map.of("status", "SUCCESS", "message", "Datacenter topology reset to baseline healthy state."));
    }
}

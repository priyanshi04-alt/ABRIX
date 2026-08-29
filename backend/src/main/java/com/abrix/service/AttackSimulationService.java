package com.abrix.service;

import com.abrix.algorithm.BlastRadiusCalculator;
import com.abrix.algorithm.ContainmentContext;
import com.abrix.dto.AttackSimulationRequestDTO;
import com.abrix.dto.BlastRadiusResultDTO;
import com.abrix.model.*;
import com.abrix.repository.AttackScenarioRepository;
import com.abrix.repository.DatacenterNodeRepository;
import com.abrix.repository.NetworkEdgeRepository;
import com.abrix.repository.ZoneRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class AttackSimulationService {

    private final AttackScenarioRepository scenarioRepository;
    private final DatacenterNodeRepository nodeRepository;
    private final NetworkEdgeRepository edgeRepository;
    private final ZoneRepository zoneRepository;
    private final BlastRadiusCalculator blastRadiusCalculator;
    private final ContainmentEventService eventService;

    public AttackSimulationService(AttackScenarioRepository scenarioRepository,
                                  DatacenterNodeRepository nodeRepository,
                                  NetworkEdgeRepository edgeRepository,
                                  ZoneRepository zoneRepository,
                                  BlastRadiusCalculator blastRadiusCalculator,
                                  ContainmentEventService eventService) {
        this.scenarioRepository = scenarioRepository;
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
        this.zoneRepository = zoneRepository;
        this.blastRadiusCalculator = blastRadiusCalculator;
        this.eventService = eventService;
    }

    public List<AttackScenario> getAllScenarios() {
        return scenarioRepository.findAll();
    }

    public Optional<AttackScenario> getScenarioByKey(String scenarioKey) {
        return scenarioRepository.findByScenarioKey(scenarioKey);
    }

    @Transactional
    public AttackScenario createScenario(AttackSimulationRequestDTO request) {
        String scenarioKey = "SCENARIO_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String name = request.getScenarioName() != null ? request.getScenarioName() : "Simulated Attack: " + request.getEntryPointNodeKey();
        String desc = request.getDescription() != null ? request.getDescription() : "Simulated attack sequence starting at " + request.getEntryPointNodeKey();

        AttackScenario scenario = new AttackScenario(
                scenarioKey, name, desc, request.getEntryPointNodeKey(),
                request.getAttackType() != null ? request.getAttackType() : AttackType.LATERAL_MOVEMENT,
                request.getPropagationTtl() > 0 ? request.getPropagationTtl() : 3
        );
        return scenarioRepository.save(scenario);
    }

    @Transactional
    public BlastRadiusResultDTO simulateAttack(AttackSimulationRequestDTO request) {
        String entryKey = request.getEntryPointNodeKey();
        DatacenterNode node = nodeRepository.findByNodeKey(entryKey)
                .orElseThrow(() -> new IllegalArgumentException("Target node not found: " + entryKey));

        // Mark node as compromised
        node.setCompromised(true);
        node.setStatus(NodeStatus.COMPROMISED);
        node.setUpdatedAt(Instant.now());
        nodeRepository.save(node);

        // Build containment context
        ContainmentContext context = new ContainmentContext(
                nodeRepository.findAll(),
                edgeRepository.findAll(),
                zoneRepository.findAll(),
                entryKey,
                request.getScenarioName(),
                request.getPropagationTtl(),
                0.60, 0.30, 0.10
        );

        BlastRadiusResultDTO blastRadius = blastRadiusCalculator.calculateBlastRadius(context);

        // Record audit event
        eventService.recordEvent(
                EventType.ATTACK_DETECTED,
                entryKey,
                null,
                String.format("Attack initiated on node %s. Blast radius reaches %d downstream nodes.",
                        entryKey, blastRadius.getReachableNodeKeys().size()),
                "CRITICAL"
        );

        return blastRadius;
    }

    public BlastRadiusResultDTO calculateBlastRadius(String entryPointNodeKey, int ttl) {
        ContainmentContext context = new ContainmentContext(
                nodeRepository.findAll(),
                edgeRepository.findAll(),
                zoneRepository.findAll(),
                entryPointNodeKey,
                "BLAST_RADIUS_QUERY",
                ttl > 0 ? ttl : 3,
                0.60, 0.30, 0.10
        );

        return blastRadiusCalculator.calculateBlastRadius(context);
    }
}

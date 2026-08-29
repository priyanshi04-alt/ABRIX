package com.abrix.service;

import com.abrix.algorithm.BlastRadiusCalculator;
import com.abrix.algorithm.ContainmentContext;
import com.abrix.algorithm.ContainmentStrategy;
import com.abrix.algorithm.ContainmentStrategyFactory;
import com.abrix.dto.*;
import com.abrix.model.*;
import com.abrix.repository.DatacenterNodeRepository;
import com.abrix.repository.IsolationDecisionRepository;
import com.abrix.repository.NetworkEdgeRepository;
import com.abrix.repository.ZoneRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ContainmentService {

    private final DatacenterNodeRepository nodeRepository;
    private final NetworkEdgeRepository edgeRepository;
    private final ZoneRepository zoneRepository;
    private final IsolationDecisionRepository decisionRepository;
    private final BlastRadiusCalculator blastRadiusCalculator;
    private final ContainmentStrategyFactory strategyFactory;
    private final ContainmentEventService eventService;

    public ContainmentService(DatacenterNodeRepository nodeRepository,
                              NetworkEdgeRepository edgeRepository,
                              ZoneRepository zoneRepository,
                              IsolationDecisionRepository decisionRepository,
                              BlastRadiusCalculator blastRadiusCalculator,
                              ContainmentStrategyFactory strategyFactory,
                              ContainmentEventService eventService) {
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
        this.zoneRepository = zoneRepository;
        this.decisionRepository = decisionRepository;
        this.blastRadiusCalculator = blastRadiusCalculator;
        this.strategyFactory = strategyFactory;
        this.eventService = eventService;
    }

    public ContainmentEvaluationResponseDTO evaluateContainment(ContainmentEvaluationRequestDTO request) {
        String entryKey = request.getEntryPointNodeKey();

        ContainmentContext context = new ContainmentContext(
                nodeRepository.findAll(),
                edgeRepository.findAll(),
                zoneRepository.findAll(),
                entryKey,
                request.getScenarioKey(),
                request.getPropagationTtl(),
                request.getAlphaSecurityWeight(),
                request.getBetaDisruptionWeight(),
                request.getGammaCostWeight()
        );

        BlastRadiusResultDTO blastRadius = blastRadiusCalculator.calculateBlastRadius(context);

        List<StrategyMetricDTO> evaluated = new ArrayList<>();
        StrategyMetricDTO recommended = null;
        double lowestLoss = Double.MAX_VALUE;

        for (ContainmentStrategy strategy : strategyFactory.getAllStrategies()) {
            StrategyMetricDTO metric = strategy.evaluate(context);
            evaluated.add(metric);

            if (metric.getTotalObjectiveLoss() < lowestLoss) {
                lowestLoss = metric.getTotalObjectiveLoss();
                recommended = metric;
            }
        }

        if (recommended != null) {
            recommended.setRecommended(true);
        }

        eventService.recordEvent(
                EventType.STRATEGY_EVALUATED,
                entryKey,
                null,
                String.format("Evaluated %d containment strategies for node %s. Recommended: %s",
                        evaluated.size(), entryKey, recommended != null ? recommended.getStrategyType() : "N/A"),
                "INFO"
        );

        return new ContainmentEvaluationResponseDTO(
                request.getScenarioKey(),
                entryKey,
                blastRadius,
                recommended,
                evaluated
        );
    }

    public ContainmentStrategyComparisonDTO compareStrategies(String entryPointNodeKey, int ttl) {
        ContainmentContext context = new ContainmentContext(
                nodeRepository.findAll(),
                edgeRepository.findAll(),
                zoneRepository.findAll(),
                entryPointNodeKey,
                "COMPARISON_QUERY",
                ttl > 0 ? ttl : 3,
                0.60, 0.30, 0.10
        );

        List<StrategyMetricDTO> metrics = strategyFactory.getAllStrategies().stream()
                .map(s -> s.evaluate(context))
                .sorted(Comparator.comparingDouble(StrategyMetricDTO::getTotalObjectiveLoss))
                .collect(Collectors.toList());

        if (!metrics.isEmpty()) {
            metrics.get(0).setRecommended(true);
        }

        return new ContainmentStrategyComparisonDTO(
                "MANUAL_COMPARISON",
                entryPointNodeKey,
                metrics
        );
    }

    @Transactional
    public IsolationDecision executeContainment(ContainmentExecutionRequestDTO request) {
        String decisionKey = "DECISION_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        List<String> targetNodes = request.getTargetNodeKeys() != null ? request.getTargetNodeKeys() : Collections.emptyList();
        List<String> targetEdges = request.getTargetEdgeKeys() != null ? request.getTargetEdgeKeys() : Collections.emptyList();

        // If target edge keys are empty, calculate based on selected strategy
        if (targetEdges.isEmpty() && targetNodes.isEmpty()) {
            ContainmentContext context = new ContainmentContext(
                    nodeRepository.findAll(),
                    edgeRepository.findAll(),
                    zoneRepository.findAll(),
                    request.getScenarioKey() != null ? request.getScenarioKey() : "NODE_WEB_POD_1",
                    request.getScenarioKey(),
                    3, 0.60, 0.30, 0.10
            );
            ContainmentStrategy strategy = strategyFactory.getStrategy(request.getStrategyType());
            StrategyMetricDTO evaluated = strategy.evaluate(context);
            targetNodes = evaluated.getIsolatedNodeKeys();
            targetEdges = evaluated.getSeveredEdgeKeys();
        }

        // Apply node isolations
        for (String nodeKey : targetNodes) {
            nodeRepository.findByNodeKey(nodeKey).ifPresent(node -> {
                node.setIsIsolated(true);
                node.setStatus(NodeStatus.ISOLATED);
                node.setUpdatedAt(Instant.now());
                nodeRepository.save(node);
            });
        }

        // Apply edge severances
        for (String edgeKey : targetEdges) {
            edgeRepository.findByEdgeKey(edgeKey).ifPresent(edge -> {
                edge.setSevered(true);
                edgeRepository.save(edge);
            });
        }

        IsolationDecision decision = new IsolationDecision(
                decisionKey,
                request.getScenarioKey(),
                request.getStrategyType(),
                targetNodes,
                targetEdges,
                0.0,
                targetEdges.size() * 0.05,
                Math.max(0.0, 1.0 - (targetEdges.size() * 0.05)),
                12,
                request.getRationale() != null ? request.getRationale() : "Automated containment execution via " + request.getStrategyType()
        );

        IsolationDecision saved = decisionRepository.save(decision);

        eventService.recordEvent(
                EventType.ISOLATION_EXECUTED,
                String.join(",", targetNodes),
                String.join(",", targetEdges),
                String.format("Executed %s isolation: %d nodes isolated, %d edges severed.",
                        request.getStrategyType(), targetNodes.size(), targetEdges.size()),
                "WARN"
        );

        return saved;
    }

    public List<IsolationDecision> getRecentDecisions() {
        return decisionRepository.findTop10ByOrderByCreatedAtDesc();
    }
}

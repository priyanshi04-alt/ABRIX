package com.abrix.algorithm;

import com.abrix.dto.BlastRadiusResultDTO;
import com.abrix.dto.StrategyMetricDTO;
import com.abrix.model.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class ContainmentStrategyTests {

    private ContainmentContext context;
    private BlastRadiusCalculator blastRadiusCalculator;
    private FullIsolationStrategy fullIsolationStrategy;
    private NeighborhoodIsolationStrategy neighborhoodIsolationStrategy;
    private RiskAwareIsolationStrategy riskAwareIsolationStrategy;
    private AdaptiveMinimumImpactStrategy adaptiveMinImpactStrategy;

    @BeforeEach
    void setUp() {
        blastRadiusCalculator = new BlastRadiusCalculator();
        fullIsolationStrategy = new FullIsolationStrategy();
        neighborhoodIsolationStrategy = new NeighborhoodIsolationStrategy();
        riskAwareIsolationStrategy = new RiskAwareIsolationStrategy();
        adaptiveMinImpactStrategy = new AdaptiveMinimumImpactStrategy();

        List<Zone> zones = Arrays.asList(
                new Zone("ZONE_DMZ", "DMZ", ZoneType.DMZ, 1, "DMZ"),
                new Zone("ZONE_APP", "APP", ZoneType.APP_TIER, 3, "App"),
                new Zone("ZONE_DATA", "DATA", ZoneType.DATA_TIER, 5, "Data")
        );

        List<DatacenterNode> nodes = Arrays.asList(
                new DatacenterNode("NODE_WEB", "Web Frontend", NodeType.CONTAINER, "ZONE_DMZ", "10.0.1.1", 0.5, 0.8, "Linux", null),
                new DatacenterNode("NODE_APP", "Order Engine", NodeType.CONTAINER, "ZONE_APP", "10.0.2.1", 0.8, 0.6, "Linux", null),
                new DatacenterNode("NODE_DB", "Primary DB", NodeType.DB_CLUSTER, "ZONE_DATA", "10.0.3.1", 0.99, 0.2, "Linux", null),
                new DatacenterNode("NODE_ANALYTICS", "Analytics", NodeType.CLOUD_INSTANCE, "ZONE_APP", "10.0.2.2", 0.3, 0.4, "Linux", null)
        );

        List<NetworkEdge> edges = Arrays.asList(
                new NetworkEdge("EDGE_WEB_APP", "NODE_WEB", "NODE_APP", "HTTPS", 8080, 0.9, 0.6, "DIRECT"),
                new NetworkEdge("EDGE_APP_DB", "NODE_APP", "NODE_DB", "JDBC", 5432, 0.95, 0.8, "DIRECT"),
                new NetworkEdge("EDGE_APP_ANALYTICS", "NODE_APP", "NODE_ANALYTICS", "HTTPS", 443, 0.3, 0.7, "DIRECT")
        );

        context = new ContainmentContext(
                nodes, edges, zones, "NODE_APP", "TEST_SCENARIO", 2, 0.6, 0.3, 0.1
        );
    }

    @Test
    void testBlastRadiusCalculation() {
        BlastRadiusResultDTO result = blastRadiusCalculator.calculateBlastRadius(context);

        assertNotNull(result);
        assertEquals("NODE_APP", result.getEntryPointNodeKey());
        assertTrue(result.getReachableNodeKeys().contains("NODE_DB"));
        assertTrue(result.getReachableNodeKeys().contains("NODE_ANALYTICS"));
        assertTrue(result.getTotalBlastRadiusScore() > 0.0);
    }

    @Test
    void testFullIsolationStrategy() {
        StrategyMetricDTO metric = fullIsolationStrategy.evaluate(context);

        assertNotNull(metric);
        assertEquals(ContainmentStrategyType.FULL_ISOLATION, metric.getStrategyType());
        assertTrue(metric.getIsolatedNodeKeys().contains("NODE_APP"));
        // Full isolation should sever all incident edges to NODE_APP (EDGE_WEB_APP, EDGE_APP_DB, EDGE_APP_ANALYTICS)
        assertEquals(3, metric.getSeveredEdgeKeys().size());
        assertTrue(metric.getServiceDisruptionIndex() > 0.5);
    }

    @Test
    void testAdaptiveMinimumImpactStrategy() {
        StrategyMetricDTO metric = adaptiveMinImpactStrategy.evaluate(context);

        assertNotNull(metric);
        assertEquals(ContainmentStrategyType.ADAPTIVE_MIN_IMPACT, metric.getStrategyType());
        assertTrue(metric.isRecommended());
        // Adaptive strategy severs the critical database link (JDBC to NODE_DB) but protects overall connectivity
        assertTrue(metric.getSeveredEdgeKeys().contains("EDGE_APP_DB"));
        assertTrue(metric.getConnectivityPreservationRatio() > 0.0);
    }
}

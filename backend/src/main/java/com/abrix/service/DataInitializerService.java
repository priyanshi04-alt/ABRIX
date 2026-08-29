package com.abrix.service;

import com.abrix.model.*;
import com.abrix.repository.AttackScenarioRepository;
import com.abrix.repository.DatacenterNodeRepository;
import com.abrix.repository.NetworkEdgeRepository;
import com.abrix.repository.ZoneRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

@Service
public class DataInitializerService implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializerService.class);

    private final ZoneRepository zoneRepository;
    private final DatacenterNodeRepository nodeRepository;
    private final NetworkEdgeRepository edgeRepository;
    private final AttackScenarioRepository scenarioRepository;

    public DataInitializerService(ZoneRepository zoneRepository,
                                  DatacenterNodeRepository nodeRepository,
                                  NetworkEdgeRepository edgeRepository,
                                  AttackScenarioRepository scenarioRepository) {
        this.zoneRepository = zoneRepository;
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
        this.scenarioRepository = scenarioRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (zoneRepository.count() == 0) {
            log.info("Initializing ABRIX Datacenter Zones...");
            List<Zone> zones = Arrays.asList(
                    new Zone("ZONE_DMZ", "Public Ingress DMZ", ZoneType.DMZ, 1, "Internet-facing ingress proxies and edge load balancers"),
                    new Zone("ZONE_APP", "Core Microservices Tier", ZoneType.APP_TIER, 3, "Containerized backend business logic and API gateways"),
                    new Zone("ZONE_DATA", "High-Security Data Vault", ZoneType.DATA_TIER, 5, "Core transactional databases, vault credentials, and payment processors"),
                    new Zone("ZONE_CLOUD_VPC", "Hybrid Cloud Analytics VPC", ZoneType.CLOUD_VPC, 2, "Cloud-burst reporting, BigQuery connectors, and asynchronous worker nodes"),
                    new Zone("ZONE_MGMT", "Out-of-Band Management", ZoneType.MANAGEMENT, 4, "Bastion hosts, CI/CD runners, and telemetry collectors")
            );
            zoneRepository.saveAll(zones);
        }

        if (nodeRepository.count() == 0) {
            log.info("Initializing ABRIX Datacenter Benchmark Nodes...");
            List<DatacenterNode> nodes = Arrays.asList(
                    new DatacenterNode("NODE_EDGE_GW", "Ingress Edge Gateway", NodeType.GATEWAY, "ZONE_DMZ", "10.0.1.10", 0.85, 0.45, "Linux Alpine", "{\"tech\": \"Envoy Proxy\", \"tier\": \"DMZ\"}"),
                    new DatacenterNode("NODE_WEB_POD_1", "Web Frontend Pod Alpha", NodeType.CONTAINER, "ZONE_DMZ", "10.0.1.21", 0.50, 0.75, "Linux Ubuntu", "{\"tech\": \"React SSR / Node\", \"tier\": \"DMZ\"}"),
                    new DatacenterNode("NODE_WEB_POD_2", "Web Frontend Pod Beta", NodeType.CONTAINER, "ZONE_DMZ", "10.0.1.22", 0.50, 0.70, "Linux Ubuntu", "{\"tech\": \"React SSR / Node\", \"tier\": \"DMZ\"}"),
                    new DatacenterNode("NODE_AUTH_SVC", "Auth & Token Service", NodeType.VM, "ZONE_APP", "10.0.2.11", 0.90, 0.30, "RHEL 9", "{\"tech\": \"Spring Security / OAuth2\", \"tier\": \"App\"}"),
                    new DatacenterNode("NODE_ORDER_PROC", "Order Processing Engine", NodeType.CONTAINER, "ZONE_APP", "10.0.2.25", 0.80, 0.65, "Linux Alpine", "{\"tech\": \"Java 17 / Spring Boot\", \"tier\": \"App\"}"),
                    new DatacenterNode("NODE_INVENTORY_SVC", "Inventory Microservice", NodeType.VM, "ZONE_APP", "10.0.2.30", 0.60, 0.40, "Ubuntu Server", "{\"tech\": \"Go / gRPC\", \"tier\": \"App\"}"),
                    new DatacenterNode("NODE_BILLING_SVC", "Billing & Invoice Worker", NodeType.CONTAINER, "ZONE_APP", "10.0.2.40", 0.75, 0.50, "Linux Alpine", "{\"tech\": \"Python FastAPI\", \"tier\": \"App\"}"),
                    new DatacenterNode("NODE_PAYMENT_GW", "Secure Payment Gateway", NodeType.CONTAINER, "ZONE_DATA", "10.0.3.5", 0.98, 0.15, "Hardened Linux", "{\"tech\": \"PCI-DSS Gateway\", \"tier\": \"Data\"}"),
                    new DatacenterNode("NODE_POSTGRES_PRI", "Primary Transactional DB", NodeType.DB_CLUSTER, "ZONE_DATA", "10.0.3.10", 0.99, 0.20, "Debian Linux", "{\"tech\": \"PostgreSQL 17 Primary\", \"tier\": \"Data\"}"),
                    new DatacenterNode("NODE_POSTGRES_REP", "Read-Only DB Replica", NodeType.DB_CLUSTER, "ZONE_DATA", "10.0.3.11", 0.70, 0.25, "Debian Linux", "{\"tech\": \"PostgreSQL 17 Replica\", \"tier\": \"Data\"}"),
                    new DatacenterNode("NODE_REDIS_CACHE", "Distributed Cache Cluster", NodeType.CONTAINER, "ZONE_DATA", "10.0.3.20", 0.65, 0.35, "Linux Alpine", "{\"tech\": \"Redis 7 Cluster\", \"tier\": \"Data\"}"),
                    new DatacenterNode("NODE_CLOUD_ETL", "Cloud Analytics Pipeline", NodeType.CLOUD_INSTANCE, "ZONE_CLOUD_VPC", "172.16.0.50", 0.40, 0.40, "AWS Linux 2023", "{\"tech\": \"Apache Spark Worker\", \"tier\": \"Cloud\"}"),
                    new DatacenterNode("NODE_CLOUD_REPORTS", "BI Reporting Dashboard", NodeType.CLOUD_INSTANCE, "ZONE_CLOUD_VPC", "172.16.0.55", 0.35, 0.50, "AWS Linux 2023", "{\"tech\": \"Metabase Instance\", \"tier\": \"Cloud\"}"),
                    new DatacenterNode("NODE_MGMT_BASTION", "Admin Bastion Host", NodeType.BARE_METAL, "ZONE_MGMT", "192.168.100.2", 0.85, 0.20, "Hardened FreeBSD", "{\"tech\": \"OpenSSH / MFA\", \"tier\": \"Management\"}"),
                    new DatacenterNode("NODE_TELEMETRY_PROM", "Prometheus & Alertmanager", NodeType.CONTAINER, "ZONE_MGMT", "192.168.100.15", 0.55, 0.30, "Linux Alpine", "{\"tech\": \"Prometheus Monitoring\", \"tier\": \"Management\"}")
            );
            nodeRepository.saveAll(nodes);
        }

        if (edgeRepository.count() == 0) {
            log.info("Initializing ABRIX Datacenter Communication Edges...");
            List<NetworkEdge> edges = Arrays.asList(
                    new NetworkEdge("EDGE_GW_TO_WEB1", "NODE_EDGE_GW", "NODE_WEB_POD_1", "HTTPS", 443, 0.80, 0.70, "DIRECT"),
                    new NetworkEdge("EDGE_GW_TO_WEB2", "NODE_EDGE_GW", "NODE_WEB_POD_2", "HTTPS", 443, 0.80, 0.70, "DIRECT"),
                    new NetworkEdge("EDGE_WEB1_TO_AUTH", "NODE_WEB_POD_1", "NODE_AUTH_SVC", "gRPC", 8443, 0.85, 0.60, "DIRECT"),
                    new NetworkEdge("EDGE_WEB2_TO_AUTH", "NODE_WEB_POD_2", "NODE_AUTH_SVC", "gRPC", 8443, 0.85, 0.60, "DIRECT"),
                    new NetworkEdge("EDGE_WEB1_TO_ORDER", "NODE_WEB_POD_1", "NODE_ORDER_PROC", "HTTPS", 8080, 0.90, 0.55, "DIRECT"),
                    new NetworkEdge("EDGE_ORDER_TO_AUTH", "NODE_ORDER_PROC", "NODE_AUTH_SVC", "gRPC", 8443, 0.75, 0.65, "DIRECT"),
                    new NetworkEdge("EDGE_ORDER_TO_INV", "NODE_ORDER_PROC", "NODE_INVENTORY_SVC", "gRPC", 9090, 0.70, 0.75, "DIRECT"),
                    new NetworkEdge("EDGE_ORDER_TO_BILLING", "NODE_ORDER_PROC", "NODE_BILLING_SVC", "AMQP", 5672, 0.60, 0.70, "DIRECT"),
                    new NetworkEdge("EDGE_ORDER_TO_PAYMENT", "NODE_ORDER_PROC", "NODE_PAYMENT_GW", "HTTPS", 8443, 0.95, 0.85, "DIRECT"),
                    new NetworkEdge("EDGE_ORDER_TO_DB_PRI", "NODE_ORDER_PROC", "NODE_POSTGRES_PRI", "JDBC", 5432, 0.95, 0.80, "DIRECT"),
                    new NetworkEdge("EDGE_AUTH_TO_DB_PRI", "NODE_AUTH_SVC", "NODE_POSTGRES_PRI", "JDBC", 5432, 0.90, 0.85, "DIRECT"),
                    new NetworkEdge("EDGE_AUTH_TO_REDIS", "NODE_AUTH_SVC", "NODE_REDIS_CACHE", "REDIS", 6379, 0.85, 0.80, "DIRECT"),
                    new NetworkEdge("EDGE_INV_TO_REDIS", "NODE_INVENTORY_SVC", "NODE_REDIS_CACHE", "REDIS", 6379, 0.65, 0.75, "DIRECT"),
                    new NetworkEdge("EDGE_INV_TO_DB_PRI", "NODE_INVENTORY_SVC", "NODE_POSTGRES_PRI", "JDBC", 5432, 0.70, 0.80, "DIRECT"),
                    new NetworkEdge("EDGE_DB_REPLICATION", "NODE_POSTGRES_PRI", "NODE_POSTGRES_REP", "TCP", 5432, 0.80, 0.95, "REPLICATION"),
                    new NetworkEdge("EDGE_REP_TO_CLOUD_ETL", "NODE_POSTGRES_REP", "NODE_CLOUD_ETL", "JDBC", 5432, 0.40, 0.60, "REPLICATION"),
                    new NetworkEdge("EDGE_ETL_TO_REPORTS", "NODE_CLOUD_ETL", "NODE_CLOUD_REPORTS", "HTTPS", 443, 0.35, 0.70, "DIRECT"),
                    new NetworkEdge("EDGE_BASTION_TO_AUTH", "NODE_MGMT_BASTION", "NODE_AUTH_SVC", "SSH", 22, 0.30, 0.95, "ADMIN"),
                    new NetworkEdge("EDGE_BASTION_TO_ORDER", "NODE_MGMT_BASTION", "NODE_ORDER_PROC", "SSH", 22, 0.30, 0.95, "ADMIN"),
                    new NetworkEdge("EDGE_BASTION_TO_DB", "NODE_MGMT_BASTION", "NODE_POSTGRES_PRI", "SSH", 22, 0.30, 0.95, "ADMIN"),
                    new NetworkEdge("EDGE_PROM_SCRAPE_WEB1", "NODE_TELEMETRY_PROM", "NODE_WEB_POD_1", "HTTP", 9100, 0.20, 0.50, "DIRECT"),
                    new NetworkEdge("EDGE_PROM_SCRAPE_ORDER", "NODE_TELEMETRY_PROM", "NODE_ORDER_PROC", "HTTP", 9100, 0.20, 0.50, "DIRECT"),
                    new NetworkEdge("EDGE_PROM_SCRAPE_DB", "NODE_TELEMETRY_PROM", "NODE_POSTGRES_PRI", "HTTP", 9187, 0.20, 0.60, "DIRECT")
            );
            edgeRepository.saveAll(edges);
        }

        if (scenarioRepository.count() == 0) {
            log.info("Initializing Seed Attack Scenarios...");
            List<AttackScenario> scenarios = Arrays.asList(
                    new AttackScenario("SCENARIO_WEB_RCE", "Web Ingress Remote Code Execution & Lateral Pivot",
                            "Attacker compromises Web Pod Alpha (NODE_WEB_POD_1) via RCE and attempts lateral traversal to internal business services.",
                            "NODE_WEB_POD_1", AttackType.LATERAL_MOVEMENT, 3),
                    new AttackScenario("SCENARIO_ORDER_SUPPLY_CHAIN", "Order Engine Supply-Chain Breach",
                            "Supply chain payload injected into Order Processing Engine (NODE_ORDER_PROC) attempting credential exfiltration from primary DB.",
                            "NODE_ORDER_PROC", AttackType.EXFILTRATION, 2)
            );
            scenarioRepository.saveAll(scenarios);
        }

        log.info("ABRIX Initial Dataset verified successfully.");
    }
}

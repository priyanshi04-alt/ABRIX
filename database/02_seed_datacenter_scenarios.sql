-- ==============================================================================
-- ABRIX: Hybrid Datacenter Benchmark Topology & Attack Scenario Seed Data
-- ==============================================================================

-- 1. Insert Zones
INSERT INTO zones (zone_key, name, zone_type, security_level, description) VALUES
('ZONE_DMZ', 'Public Ingress DMZ', 'DMZ', 1, 'Internet-facing ingress proxies and edge load balancers'),
('ZONE_APP', 'Core Microservices Tier', 'APP_TIER', 3, 'Containerized backend business logic and API gateways'),
('ZONE_DATA', 'High-Security Data Vault', 'DATA_TIER', 5, 'Core transactional databases, vault credentials, and payment processors'),
('ZONE_CLOUD_VPC', 'Hybrid Cloud Analytics VPC', 'CLOUD_VPC', 2, 'Cloud-burst reporting, BigQuery connectors, and asynchronous worker nodes'),
('ZONE_MGMT', 'Out-of-Band Management', 'MANAGEMENT', 4, 'Bastion hosts, CI/CD runners, and telemetry collectors')
ON CONFLICT (zone_key) DO NOTHING;

-- 2. Insert Datacenter Nodes
INSERT INTO datacenter_nodes (node_key, name, node_type, zone_key, ip_address, status, criticality_score, vulnerability_score, is_compromised, is_isolated, operating_system, metadata) VALUES
('NODE_EDGE_GW', 'Ingress Edge Gateway', 'GATEWAY', 'ZONE_DMZ', '10.0.1.10', 'ACTIVE', 0.85, 0.45, FALSE, FALSE, 'Linux Alpine', '{"tech": "Envoy Proxy", "tier": "DMZ"}'),
('NODE_WEB_POD_1', 'Web Frontend Pod Alpha', 'CONTAINER', 'ZONE_DMZ', '10.0.1.21', 'ACTIVE', 0.50, 0.75, FALSE, FALSE, 'Linux Ubuntu', '{"tech": "React SSR / Node", "tier": "DMZ"}'),
('NODE_WEB_POD_2', 'Web Frontend Pod Beta', 'CONTAINER', 'ZONE_DMZ', '10.0.1.22', 'ACTIVE', 0.50, 0.70, FALSE, FALSE, 'Linux Ubuntu', '{"tech": "React SSR / Node", "tier": "DMZ"}'),
('NODE_AUTH_SVC', 'Auth & Token Service', 'VM', 'ZONE_APP', '10.0.2.11', 'ACTIVE', 0.90, 0.30, FALSE, FALSE, 'RHEL 9', '{"tech": "Spring Security / OAuth2", "tier": "App"}'),
('NODE_ORDER_PROC', 'Order Processing Engine', 'CONTAINER', 'ZONE_APP', '10.0.2.25', 'ACTIVE', 0.80, 0.65, FALSE, FALSE, 'Linux Alpine', '{"tech": "Java 17 / Spring Boot", "tier": "App"}'),
('NODE_INVENTORY_SVC', 'Inventory Microservice', 'VM', 'ZONE_APP', '10.0.2.30', 'ACTIVE', 0.60, 0.40, FALSE, FALSE, 'Ubuntu Server', '{"tech": "Go / gRPC", "tier": "App"}'),
('NODE_BILLING_SVC', 'Billing & Invoice Worker', 'CONTAINER', 'ZONE_APP', '10.0.2.40', 'ACTIVE', 0.75, 0.50, FALSE, FALSE, 'Linux Alpine', '{"tech": "Python FastAPI", "tier": "App"}'),
('NODE_PAYMENT_GW', 'Secure Payment Gateway', 'CONTAINER', 'ZONE_DATA', '10.0.3.5', 'ACTIVE', 0.98, 0.15, FALSE, FALSE, 'Hardened Linux', '{"tech": "PCI-DSS Gateway", "tier": "Data"}'),
('NODE_POSTGRES_PRI', 'Primary Transactional DB', 'DB_CLUSTER', 'ZONE_DATA', '10.0.3.10', 'ACTIVE', 0.99, 0.20, FALSE, FALSE, 'Debian Linux', '{"tech": "PostgreSQL 17 Primary", "tier": "Data"}'),
('NODE_POSTGRES_REP', 'Read-Only DB Replica', 'DB_CLUSTER', 'ZONE_DATA', '10.0.3.11', 'ACTIVE', 0.70, 0.25, FALSE, FALSE, 'Debian Linux', '{"tech": "PostgreSQL 17 Replica", "tier": "Data"}'),
('NODE_REDIS_CACHE', 'Distributed Cache Cluster', 'CONTAINER', 'ZONE_DATA', '10.0.3.20', 'ACTIVE', 0.65, 0.35, FALSE, FALSE, 'Linux Alpine', '{"tech": "Redis 7 Cluster", "tier": "Data"}'),
('NODE_CLOUD_ETL', 'Cloud Analytics Pipeline', 'CLOUD_INSTANCE', 'ZONE_CLOUD_VPC', '172.16.0.50', 'ACTIVE', 0.40, 0.40, FALSE, FALSE, 'AWS Linux 2023', '{"tech": "Apache Spark Worker", "tier": "Cloud"}'),
('NODE_CLOUD_REPORTS', 'BI Reporting Dashboard', 'CLOUD_INSTANCE', 'ZONE_CLOUD_VPC', '172.16.0.55', 'ACTIVE', 0.35, 0.50, FALSE, FALSE, 'AWS Linux 2023', '{"tech": "Metabase Instance", "tier": "Cloud"}'),
('NODE_MGMT_BASTION', 'Admin Bastion Host', 'BARE_METAL', 'ZONE_MGMT', '192.168.100.2', 'ACTIVE', 0.85, 0.20, FALSE, FALSE, 'Hardened FreeBSD', '{"tech": "OpenSSH / MFA", "tier": "Management"}'),
('NODE_TELEMETRY_PROM', 'Prometheus & Alertmanager', 'CONTAINER', 'ZONE_MGMT', '192.168.100.15', 'ACTIVE', 0.55, 0.30, FALSE, FALSE, 'Linux Alpine', '{"tech": "Prometheus Monitoring", "tier": "Management"}')
ON CONFLICT (node_key) DO NOTHING;

-- 3. Insert Network Edges (Directed Communication Channels)
INSERT INTO network_edges (edge_key, source_node_key, target_node_key, protocol, port, bandwidth_cost, trust_level, access_type, is_severed) VALUES
('EDGE_GW_TO_WEB1', 'NODE_EDGE_GW', 'NODE_WEB_POD_1', 'HTTPS', 443, 0.80, 0.70, 'DIRECT', FALSE),
('EDGE_GW_TO_WEB2', 'NODE_EDGE_GW', 'NODE_WEB_POD_2', 'HTTPS', 443, 0.80, 0.70, 'DIRECT', FALSE),
('EDGE_WEB1_TO_AUTH', 'NODE_WEB_POD_1', 'NODE_AUTH_SVC', 'gRPC', 8443, 0.85, 0.60, 'DIRECT', FALSE),
('EDGE_WEB2_TO_AUTH', 'NODE_WEB_POD_2', 'NODE_AUTH_SVC', 'gRPC', 8443, 0.85, 0.60, 'DIRECT', FALSE),
('EDGE_WEB1_TO_ORDER', 'NODE_WEB_POD_1', 'NODE_ORDER_PROC', 'HTTPS', 8080, 0.90, 0.55, 'DIRECT', FALSE),
('EDGE_ORDER_TO_AUTH', 'NODE_ORDER_PROC', 'NODE_AUTH_SVC', 'gRPC', 8443, 0.75, 0.65, 'DIRECT', FALSE),
('EDGE_ORDER_TO_INV', 'NODE_ORDER_PROC', 'NODE_INVENTORY_SVC', 'gRPC', 9090, 0.70, 0.75, 'DIRECT', FALSE),
('EDGE_ORDER_TO_BILLING', 'NODE_ORDER_PROC', 'NODE_BILLING_SVC', 'AMQP', 5672, 0.60, 0.70, 'DIRECT', FALSE),
('EDGE_ORDER_TO_PAYMENT', 'NODE_ORDER_PROC', 'NODE_PAYMENT_GW', 'HTTPS', 8443, 0.95, 0.85, 'DIRECT', FALSE),
('EDGE_ORDER_TO_DB_PRI', 'NODE_ORDER_PROC', 'NODE_POSTGRES_PRI', 'JDBC', 5432, 0.95, 0.80, 'DIRECT', FALSE),
('EDGE_AUTH_TO_DB_PRI', 'NODE_AUTH_SVC', 'NODE_POSTGRES_PRI', 'JDBC', 5432, 0.90, 0.85, 'DIRECT', FALSE),
('EDGE_AUTH_TO_REDIS', 'NODE_AUTH_SVC', 'NODE_REDIS_CACHE', 'REDIS', 6379, 0.85, 0.80, 'DIRECT', FALSE),
('EDGE_INV_TO_REDIS', 'NODE_INVENTORY_SVC', 'NODE_REDIS_CACHE', 'REDIS', 6379, 0.65, 0.75, 'DIRECT', FALSE),
('EDGE_INV_TO_DB_PRI', 'NODE_INVENTORY_SVC', 'NODE_POSTGRES_PRI', 'JDBC', 5432, 0.70, 0.80, 'DIRECT', FALSE),
('EDGE_DB_REPLICATION', 'NODE_POSTGRES_PRI', 'NODE_POSTGRES_REP', 'TCP', 5432, 0.80, 0.95, 'REPLICATION', FALSE),
('EDGE_REP_TO_CLOUD_ETL', 'NODE_POSTGRES_REP', 'NODE_CLOUD_ETL', 'JDBC', 5432, 0.40, 0.60, 'REPLICATION', FALSE),
('EDGE_ETL_TO_REPORTS', 'NODE_CLOUD_ETL', 'NODE_CLOUD_REPORTS', 'HTTPS', 443, 0.35, 0.70, 'DIRECT', FALSE),
('EDGE_BASTION_TO_AUTH', 'NODE_MGMT_BASTION', 'NODE_AUTH_SVC', 'SSH', 22, 0.30, 0.95, 'ADMIN', FALSE),
('EDGE_BASTION_TO_ORDER', 'NODE_MGMT_BASTION', 'NODE_ORDER_PROC', 'SSH', 22, 0.30, 0.95, 'ADMIN', FALSE),
('EDGE_BASTION_TO_DB', 'NODE_MGMT_BASTION', 'NODE_POSTGRES_PRI', 'SSH', 22, 0.30, 0.95, 'ADMIN', FALSE),
('EDGE_PROM_SCRAPE_WEB1', 'NODE_TELEMETRY_PROM', 'NODE_WEB_POD_1', 'HTTP', 9100, 0.20, 0.50, 'DIRECT', FALSE),
('EDGE_PROM_SCRAPE_ORDER', 'NODE_TELEMETRY_PROM', 'NODE_ORDER_PROC', 'HTTP', 9100, 0.20, 0.50, 'DIRECT', FALSE),
('EDGE_PROM_SCRAPE_DB', 'NODE_TELEMETRY_PROM', 'NODE_POSTGRES_PRI', 'HTTP', 9187, 0.20, 0.60, 'DIRECT', FALSE)
ON CONFLICT (edge_key) DO NOTHING;

-- 4. Insert Realistic Attack Scenarios
-- Scenario 1: Compromised Web Frontend Pod (RCE zero-day) moving laterally to Order Processor & Auth
INSERT INTO attack_scenarios (scenario_key, name, description, entry_point_node_key, attack_type, propagation_ttl, status) VALUES
('SCENARIO_WEB_RCE', 'Web Ingress Remote Code Execution & Lateral Propagation', 
 'Attacker exploits a deserialization vulnerability on Web Pod Alpha (NODE_WEB_POD_1), gaining interactive shell access and attempting lateral pivoting to Order Processing and Auth Services.', 
 'NODE_WEB_POD_1', 'LATERAL_MOVEMENT', 3, 'ACTIVE'),

-- Scenario 2: Supply chain vulnerability in Order Processing Engine targeting the Primary PostgreSQL DB and Payment Gateway
('SCENARIO_ORDER_SUPPLY_CHAIN', 'Order Engine Supply-Chain Breach Targeting Data Vault', 
 'Malicious dependency injected into Order Processing Engine (NODE_ORDER_PROC). Attacker attempts credential dumping and high-value exfiltration against Payment Gateway and Primary PostgreSQL Database.', 
 'NODE_ORDER_PROC', 'EXFILTRATION', 2, 'PENDING')
ON CONFLICT (scenario_key) DO NOTHING;

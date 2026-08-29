-- ==============================================================================
-- ABRIX: Adaptive Blast-Radius Isolation Framework
-- Database Schema Definition (PostgreSQL 17 compatible)
-- ==============================================================================

-- 1. Security Zones Table
CREATE TABLE IF NOT EXISTS zones (
    id BIGSERIAL PRIMARY KEY,
    zone_key VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(128) NOT NULL,
    zone_type VARCHAR(64) NOT NULL, -- e.g. DMZ, APP_TIER, DATA_TIER, CLOUD_VPC, MANAGEMENT
    security_level INTEGER NOT NULL DEFAULT 1, -- 1 (lowest/public) to 5 (most secure/vault)
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Datacenter Nodes (Assets / Hosts / Pods / VMs)
CREATE TABLE IF NOT EXISTS datacenter_nodes (
    id BIGSERIAL PRIMARY KEY,
    node_key VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(128) NOT NULL,
    node_type VARCHAR(64) NOT NULL, -- VM, CONTAINER, BARE_METAL, CLOUD_INSTANCE, DB_CLUSTER, GATEWAY, LOAD_BALANCER
    zone_key VARCHAR(64) REFERENCES zones(zone_key) ON DELETE SET NULL,
    ip_address VARCHAR(45) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, DEGRADED, ISOLATED, COMPROMISED, OFFLINE
    criticality_score DOUBLE PRECISION NOT NULL DEFAULT 0.5, -- 0.0 to 1.0 (Business impact weight)
    vulnerability_score DOUBLE PRECISION NOT NULL DEFAULT 0.1, -- 0.0 to 1.0 (CVSS exploitability)
    is_compromised BOOLEAN NOT NULL DEFAULT FALSE,
    is_isolated BOOLEAN NOT NULL DEFAULT FALSE,
    operating_system VARCHAR(64),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Network Edges (Communication Channels & Trust Relationships)
CREATE TABLE IF NOT EXISTS network_edges (
    id BIGSERIAL PRIMARY KEY,
    edge_key VARCHAR(128) UNIQUE NOT NULL,
    source_node_key VARCHAR(64) NOT NULL REFERENCES datacenter_nodes(node_key) ON DELETE CASCADE,
    target_node_key VARCHAR(64) NOT NULL REFERENCES datacenter_nodes(node_key) ON DELETE CASCADE,
    protocol VARCHAR(32) NOT NULL DEFAULT 'TCP', -- HTTPS, gRPC, JDBC, REDIS, SSH, AMQP
    port INTEGER NOT NULL DEFAULT 443,
    bandwidth_cost DOUBLE PRECISION NOT NULL DEFAULT 1.0, -- Business traffic criticality / volume
    trust_level DOUBLE PRECISION NOT NULL DEFAULT 0.5, -- 0.0 (untrusted/perimeter) to 1.0 (internal mTLS)
    access_type VARCHAR(64) NOT NULL DEFAULT 'DIRECT', -- DIRECT, REVERSE_PROXY, REPLICATION, ADMIN
    is_severed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Attack Scenarios
CREATE TABLE IF NOT EXISTS attack_scenarios (
    id BIGSERIAL PRIMARY KEY,
    scenario_key VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    entry_point_node_key VARCHAR(64) REFERENCES datacenter_nodes(node_key) ON DELETE CASCADE,
    attack_type VARCHAR(64) NOT NULL, -- LATERAL_MOVEMENT, RANSOMWARE, PRIVILEGE_ESCALATION, EXFILTRATION
    propagation_ttl INTEGER NOT NULL DEFAULT 3,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING', -- PENDING, ACTIVE, CONTAINED, SIMULATED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Isolation Decisions (Algorithm containment results)
CREATE TABLE IF NOT EXISTS isolation_decisions (
    id BIGSERIAL PRIMARY KEY,
    decision_key VARCHAR(64) UNIQUE NOT NULL,
    scenario_id BIGINT REFERENCES attack_scenarios(id) ON DELETE CASCADE,
    strategy_type VARCHAR(64) NOT NULL, -- FULL_ISOLATION, NEIGHBORHOOD_ISOLATION, RISK_AWARE_ISOLATION, ADAPTIVE_MIN_IMPACT
    isolated_nodes JSONB NOT NULL DEFAULT '[]', -- List of node_keys quarantined
    severed_edges JSONB NOT NULL DEFAULT '[]', -- List of edge_keys severed
    blast_radius_score DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    service_disruption_index DOUBLE PRECISION NOT NULL DEFAULT 0.0, -- 0.0 (no disruption) to 1.0 (total outage)
    connectivity_preservation_ratio DOUBLE PRECISION NOT NULL DEFAULT 1.0, -- % of healthy traffic retained
    execution_time_ms BIGINT DEFAULT 0,
    rationale TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Containment Events (Audit Log & Real-time Stream)
CREATE TABLE IF NOT EXISTS containment_events (
    id BIGSERIAL PRIMARY KEY,
    event_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    event_type VARCHAR(64) NOT NULL, -- ATTACK_DETECTED, BLAST_RADIUS_COMPUTED, BOUNDARY_RECOMMENDED, ISOLATION_EXECUTED, RESTORATION_APPLIED
    affected_node_key VARCHAR(64),
    affected_edge_key VARCHAR(128),
    details JSONB,
    severity VARCHAR(32) NOT NULL DEFAULT 'INFO' -- INFO, WARN, CRITICAL
);

-- Indices for performance
CREATE INDEX IF NOT EXISTS idx_dc_nodes_zone ON datacenter_nodes(zone_key);
CREATE INDEX IF NOT EXISTS idx_dc_nodes_status ON datacenter_nodes(status);
CREATE INDEX IF NOT EXISTS idx_edges_source ON network_edges(source_node_key);
CREATE INDEX IF NOT EXISTS idx_edges_target ON network_edges(target_node_key);
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON containment_events(event_timestamp);

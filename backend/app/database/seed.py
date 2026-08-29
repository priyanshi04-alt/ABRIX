from sqlalchemy.orm import Session
from app.models.asset import Asset
from app.models.dependency import Dependency
from app.models.event import SecurityEvent
from app.models.incident import Incident
from app.models.isolation import ContainmentAction
from datetime import datetime, timezone

SEED_ASSETS = [
    # Cloud Segment
    {
        "id": "cloud-web-01",
        "name": "Cloud Ingress Web Gateway",
        "type": "GATEWAY",
        "environment": "cloud",
        "network_segment": "DMZ",
        "criticality": 6.0,
        "exposure_score": 8.5,
        "status": "healthy",
        "ip_address": "10.0.1.10",
        "owner": "SecOps Cloud Team",
        "services": ["nginx-reverse-proxy", "ssl-termination", "waf"]
    },
    {
        "id": "cloud-api-01",
        "name": "Cloud Core API Gateway",
        "type": "CONTAINER",
        "environment": "cloud",
        "network_segment": "APPLICATION",
        "criticality": 8.0,
        "exposure_score": 6.5,
        "status": "healthy",
        "ip_address": "10.0.2.25",
        "owner": "Backend Platform Team",
        "services": ["fastapi-gateway", "order-service", "checkout-engine"]
    },
    {
        "id": "cloud-auth-01",
        "name": "Cloud Identity & Token Broker",
        "type": "VM",
        "environment": "cloud",
        "network_segment": "APPLICATION",
        "criticality": 9.0,
        "exposure_score": 5.0,
        "status": "healthy",
        "ip_address": "10.0.2.11",
        "owner": "IAM Security Team",
        "services": ["oauth2-server", "jwt-issuer", "vault-client"]
    },
    {
        "id": "cloud-db-01",
        "name": "Cloud Aurora PostgreSQL Primary",
        "type": "DB_CLUSTER",
        "environment": "cloud",
        "network_segment": "DATABASE",
        "criticality": 10.0,
        "exposure_score": 2.5,
        "status": "healthy",
        "ip_address": "10.0.3.10",
        "owner": "Data Ops Team",
        "services": ["postgresql-engine", "pg-replication", "transaction-manager"]
    },
    {
        "id": "cloud-storage-01",
        "name": "Cloud S3 Data Lake Vault",
        "type": "STORAGE",
        "environment": "cloud",
        "network_segment": "DATABASE",
        "criticality": 8.0,
        "exposure_score": 3.0,
        "status": "healthy",
        "ip_address": "10.0.3.50",
        "owner": "Data Engineering",
        "services": ["s3-api", "blob-store", "compliance-archive"]
    },
    {
        "id": "cloud-etl-01",
        "name": "Cloud Analytics Pipeline",
        "type": "CONTAINER",
        "environment": "cloud",
        "network_segment": "APPLICATION",
        "criticality": 5.0,
        "exposure_score": 4.0,
        "status": "healthy",
        "ip_address": "10.0.2.80",
        "owner": "BI Analytics",
        "services": ["spark-worker", "kafka-stream"]
    },

    # On-Premise Segment
    {
        "id": "onprem-dc-01",
        "name": "Active Directory Domain Controller",
        "type": "VM",
        "environment": "onprem",
        "network_segment": "INTERNAL",
        "criticality": 10.0,
        "exposure_score": 3.5,
        "status": "healthy",
        "ip_address": "192.168.1.10",
        "owner": "Enterprise IT",
        "services": ["activedirectory", "kerberos-kdc", "ldap-service", "dns"]
    },
    {
        "id": "onprem-auth-01",
        "name": "On-Premises SSO Bridge",
        "type": "VM",
        "environment": "onprem",
        "network_segment": "INTERNAL",
        "criticality": 8.0,
        "exposure_score": 4.0,
        "status": "healthy",
        "ip_address": "192.168.1.15",
        "owner": "IAM Security Team",
        "services": ["radius-server", "saml-idp", "ldap-proxy"]
    },
    {
        "id": "onprem-file-01",
        "name": "Enterprise NAS File Storage",
        "type": "STORAGE",
        "environment": "onprem",
        "network_segment": "INTERNAL",
        "criticality": 7.0,
        "exposure_score": 5.0,
        "status": "healthy",
        "ip_address": "192.168.1.50",
        "owner": "Storage Admins",
        "services": ["smb-v3", "nfs-daemon", "backup-sync"]
    },
    {
        "id": "onprem-db-01",
        "name": "Core Financial Oracle Database",
        "type": "DB_CLUSTER",
        "environment": "onprem",
        "network_segment": "DATABASE",
        "criticality": 10.0,
        "exposure_score": 2.0,
        "status": "healthy",
        "ip_address": "192.168.2.10",
        "owner": "FinTech DBA Team",
        "services": ["oracle-sql", "financial-ledger", "audit-vault"]
    },
    {
        "id": "onprem-monitoring-01",
        "name": "Central SIEM & Prometheus Monitor",
        "type": "VM",
        "environment": "onprem",
        "network_segment": "MANAGEMENT",
        "criticality": 7.0,
        "exposure_score": 3.0,
        "status": "healthy",
        "ip_address": "192.168.100.15",
        "owner": "SecOps Core",
        "services": ["prometheus", "grafana", "siem-collector"]
    },
    {
        "id": "onprem-bastion-01",
        "name": "Admin PAM Bastion Host",
        "type": "BARE_METAL",
        "environment": "onprem",
        "network_segment": "MANAGEMENT",
        "criticality": 9.0,
        "exposure_score": 4.5,
        "status": "healthy",
        "ip_address": "192.168.100.2",
        "owner": "SecOps Admins",
        "services": ["ssh-bastion", "rdp-gateway", "pam-broker"]
    }
]

SEED_DEPENDENCIES = [
    # Cloud Internal Flows
    {"source_asset_id": "cloud-web-01", "target_asset_id": "cloud-api-01", "protocol": "HTTPS", "port": 443, "bandwidth_cost": 0.9, "trust_level": 0.7, "description": "Public HTTPS traffic forwarded to API"},
    {"source_asset_id": "cloud-api-01", "target_asset_id": "cloud-auth-01", "protocol": "gRPC", "port": 8443, "bandwidth_cost": 0.85, "trust_level": 0.8, "description": "Token verification & auth requests"},
    {"source_asset_id": "cloud-api-01", "target_asset_id": "cloud-db-01", "protocol": "JDBC", "port": 5432, "bandwidth_cost": 0.95, "trust_level": 0.8, "description": "Transactional DB queries"},
    {"source_asset_id": "cloud-api-01", "target_asset_id": "cloud-storage-01", "protocol": "HTTPS", "port": 443, "bandwidth_cost": 0.7, "trust_level": 0.85, "description": "Payload receipt upload"},
    {"source_asset_id": "cloud-auth-01", "target_asset_id": "cloud-db-01", "protocol": "JDBC", "port": 5432, "bandwidth_cost": 0.9, "trust_level": 0.85, "description": "User credential lookup"},
    {"source_asset_id": "cloud-db-01", "target_asset_id": "cloud-etl-01", "protocol": "JDBC", "port": 5432, "bandwidth_cost": 0.5, "trust_level": 0.8, "description": "Replication feed for analytics"},

    # Hybrid Cloud <-> On-Premises Bridge
    {"source_asset_id": "cloud-auth-01", "target_asset_id": "onprem-auth-01", "protocol": "TLS", "port": 8443, "bandwidth_cost": 0.6, "trust_level": 0.75, "description": "Hybrid identity federation bridge"},
    
    # On-Premises Internal Flows
    {"source_asset_id": "onprem-auth-01", "target_asset_id": "onprem-dc-01", "protocol": "LDAP", "port": 389, "bandwidth_cost": 0.8, "trust_level": 0.9, "description": "Active Directory credential auth"},
    {"source_asset_id": "onprem-file-01", "target_asset_id": "onprem-dc-01", "protocol": "Kerberos", "port": 88, "bandwidth_cost": 0.75, "trust_level": 0.85, "description": "SMB file share Kerberos auth"},
    {"source_asset_id": "onprem-file-01", "target_asset_id": "onprem-db-01", "protocol": "JDBC", "port": 1521, "bandwidth_cost": 0.7, "trust_level": 0.7, "description": "Financial reports batch sync"},

    # Management & PAM Control Plane
    {"source_asset_id": "onprem-bastion-01", "target_asset_id": "onprem-dc-01", "protocol": "SSH", "port": 22, "bandwidth_cost": 0.3, "trust_level": 0.95, "description": "Domain controller admin session"},
    {"source_asset_id": "onprem-bastion-01", "target_asset_id": "cloud-api-01", "protocol": "SSH", "port": 22, "bandwidth_cost": 0.3, "trust_level": 0.95, "description": "Cloud API container admin access"},
    {"source_asset_id": "onprem-bastion-01", "target_asset_id": "onprem-db-01", "protocol": "SSH", "port": 22, "bandwidth_cost": 0.3, "trust_level": 0.95, "description": "Financial database DBA maintenance"},

    # Telemetry Monitoring Links
    {"source_asset_id": "onprem-monitoring-01", "target_asset_id": "cloud-web-01", "protocol": "HTTPS", "port": 9100, "bandwidth_cost": 0.2, "trust_level": 0.9, "description": "Prometheus metric scraper"},
    {"source_asset_id": "onprem-monitoring-01", "target_asset_id": "cloud-api-01", "protocol": "HTTPS", "port": 9100, "bandwidth_cost": 0.2, "trust_level": 0.9, "description": "Prometheus metric scraper"},
    {"source_asset_id": "onprem-monitoring-01", "target_asset_id": "onprem-dc-01", "protocol": "HTTPS", "port": 9100, "bandwidth_cost": 0.2, "trust_level": 0.9, "description": "Prometheus metric scraper"},
    {"source_asset_id": "onprem-monitoring-01", "target_asset_id": "onprem-db-01", "protocol": "HTTPS", "port": 9100, "bandwidth_cost": 0.2, "trust_level": 0.9, "description": "Prometheus metric scraper"}
]

SCENARIOS = [
    {
        "scenario_id": "SCENARIO-1",
        "name": "Compromised Cloud API Gateway",
        "category": "Cloud Ingress Exploitation",
        "entry_point_asset": "cloud-api-01",
        "event_type": "malware_detection",
        "severity": 9.0,
        "confidence": 0.92,
        "description": "Suspicious reverse-shell and unauthorized database queries detected on Cloud API Gateway. Attacker attempting credential theft and database dump.",
        "expected_abrix_strategy": "MINIMAL_ISOLATION"
    },
    {
        "scenario_id": "SCENARIO-2",
        "name": "Credential Compromise & IAM Abuse",
        "category": "Identity Hijacking",
        "entry_point_asset": "cloud-auth-01",
        "event_type": "credential_compromise",
        "severity": 8.5,
        "confidence": 0.88,
        "description": "Stolen administrative JWT detected issuing privileged tokens across hybrid bridge towards On-Premise SSO.",
        "expected_abrix_strategy": "DEPENDENCY_AWARE"
    },
    {
        "scenario_id": "SCENARIO-3",
        "name": "Ransomware Lateral Movement in On-Premise",
        "category": "On-Prem Lateral Spread",
        "entry_point_asset": "onprem-file-01",
        "event_type": "lateral_movement",
        "severity": 8.0,
        "confidence": 0.85,
        "description": "Ransomware encryption activity detected on NAS storage host attempting SMB sweeps against Domain Controller.",
        "expected_abrix_strategy": "DEPENDENCY_AWARE"
    },
    {
        "scenario_id": "SCENARIO-4",
        "name": "Low-Confidence Ingress Network Anomaly",
        "category": "Anomaly Triage",
        "entry_point_asset": "cloud-web-01",
        "event_type": "network_anomaly",
        "severity": 4.5,
        "confidence": 0.42,
        "description": "Unusual traffic burst detected at perimeter DMZ. Low attack confidence; full quarantine would cause 85% outage, adaptive monitoring advised.",
        "expected_abrix_strategy": "MINIMAL_ISOLATION"
    }
]

def seed_database(db: Session, reset: bool = False):
    if reset:
        db.query(ContainmentAction).delete()
        db.query(Incident).delete()
        db.query(SecurityEvent).delete()
        db.query(Dependency).delete()
        db.query(Asset).delete()
        db.commit()

    # Seed assets if empty
    if db.query(Asset).count() == 0:
        for a_data in SEED_ASSETS:
            asset = Asset(**a_data)
            db.add(asset)
        db.commit()

    # Seed dependencies if empty
    if db.query(Dependency).count() == 0:
        for d_data in SEED_DEPENDENCIES:
            dep = Dependency(**d_data)
            db.add(dep)
        db.commit()

    # Initial baseline audit log if empty
    if db.query(ContainmentAction).count() == 0:
        init_action = ContainmentAction(
            action_id="ACT-INIT-001",
            timestamp=datetime.now(timezone.utc),
            actor="ABRIX_CORE",
            action="INITIALIZE_TOPOLOGY",
            target="HYBRID_DATACENTER",
            previous_state="COLD_START",
            new_state="HEALTHY_MONITORED",
            reason="System bootstrap: Seeded 12 hybrid workloads and 17 dependency vectors.",
            risk_score=0.0,
            decision="AUTOMATED",
            status="COMPLETED",
            details={"assets_count": len(SEED_ASSETS), "dependencies_count": len(SEED_DEPENDENCIES)}
        )
        db.add(init_action)
        db.commit()

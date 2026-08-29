import os
import sys
import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from app.database.database import Base, get_db
from app.database.seed import seed_database
from app.models.asset import Asset
from app.models.dependency import Dependency
from app.models.event import SecurityEvent
from app.models.incident import Incident
from app.services.dependency_engine import DependencyEngine
from app.services.risk_engine import RiskEngine
from app.services.blast_radius_engine import BlastRadiusEngine
from app.services.isolation_engine import IsolationEngine
from app.services.impact_engine import ImpactEngine
from app.services.explanation_engine import ExplanationEngine
from app.main import app

# In-memory SQLite with StaticPool so all threads/sessions share the same DB
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    seed_database(db, reset=True)
    yield db
    db.close()
    Base.metadata.drop_all(bind=test_engine)

@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


# =====================================================================
# 1. RISK ENGINE TESTS
# =====================================================================

def test_risk_engine_baseline(db_session):
    risk = RiskEngine.calculate_asset_risk(db_session, "cloud-api-01")
    assert risk.risk_score >= 0.0
    assert risk.risk_score <= 100.0
    assert risk.risk_level in ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
    assert risk.factors.criticality == 80.0

def test_risk_engine_critical_malware(db_session):
    event = SecurityEvent(
        event_id="TEST-EVT-1",
        source_asset="cloud-api-01",
        event_type="malware_detection",
        severity=10.0,
        confidence=0.95
    )
    risk = RiskEngine.calculate_asset_risk(db_session, "cloud-api-01", event=event)
    assert risk.risk_score >= 75.0
    assert risk.risk_level == "CRITICAL"
    assert risk.factors.severity == 100.0
    assert risk.factors.confidence == 95.0

def test_risk_engine_low_severity_event(db_session):
    event = SecurityEvent(
        event_id="TEST-EVT-2",
        source_asset="cloud-web-01",
        event_type="network_anomaly",
        severity=2.0,
        confidence=0.3
    )
    risk = RiskEngine.calculate_asset_risk(db_session, "cloud-web-01", event=event)
    assert risk.risk_score < 50.0
    assert risk.risk_level in ["LOW", "MEDIUM"]

def test_risk_engine_invalid_asset(db_session):
    with pytest.raises(ValueError):
        RiskEngine.calculate_asset_risk(db_session, "non-existent-asset")


# =====================================================================
# 2. DEPENDENCY & GRAPH ENGINE TESTS
# =====================================================================

def test_dependency_engine_graph_construction(db_session):
    G = DependencyEngine.build_graph(db_session)
    assert G.number_of_nodes() == 12
    assert G.number_of_edges() == 17
    assert G.has_node("cloud-api-01")
    assert G.has_node("cloud-db-01")

def test_dependency_engine_direct_downstream(db_session):
    G = DependencyEngine.build_graph(db_session)
    downstream = DependencyEngine.get_direct_downstream(G, "cloud-api-01")
    assert "cloud-auth-01" in downstream
    assert "cloud-db-01" in downstream
    assert "cloud-storage-01" in downstream

def test_dependency_engine_direct_upstream(db_session):
    G = DependencyEngine.build_graph(db_session)
    upstream = DependencyEngine.get_direct_upstream(G, "cloud-api-01")
    assert "cloud-web-01" in upstream
    assert "onprem-bastion-01" in upstream

def test_dependency_engine_multi_hop_reachable(db_session):
    G = DependencyEngine.build_graph(db_session)
    reach = DependencyEngine.get_reachable_subgraph(G, "cloud-web-01", max_depth=3)
    assert "cloud-api-01" in reach["reachable_nodes"]
    assert "cloud-db-01" in reach["reachable_nodes"]
    assert len(reach["paths"]) > 0

def test_dependency_engine_propagation_score(db_session):
    G = DependencyEngine.build_graph(db_session)
    score = DependencyEngine.get_propagation_potential(G, "cloud-api-01")
    assert score > 30.0
    assert score <= 100.0


# =====================================================================
# 3. BLAST RADIUS ENGINE TESTS
# =====================================================================

def test_blast_radius_api_gateway(db_session):
    blast = BlastRadiusEngine.calculate_blast_radius(db_session, "cloud-api-01", max_depth=3)
    assert blast.source_asset == "cloud-api-01"
    assert "cloud-db-01" in blast.direct_assets
    assert "cloud-auth-01" in blast.direct_assets
    assert "cloud-db-01" in blast.critical_assets
    assert blast.blast_radius_count >= 3
    assert blast.estimated_impact["critical_assets_count"] >= 1

def test_blast_radius_leaf_node(db_session):
    blast = BlastRadiusEngine.calculate_blast_radius(db_session, "cloud-storage-01", max_depth=3)
    assert blast.source_asset == "cloud-storage-01"
    assert len(blast.direct_assets) == 0
    assert blast.blast_radius_count == 0


# =====================================================================
# 4. ISOLATION ENGINE & OPTIMIZATION TESTS
# =====================================================================

def test_isolation_strategies_generated(db_session):
    risk = RiskEngine.calculate_asset_risk(db_session, "cloud-api-01")
    blast = BlastRadiusEngine.calculate_blast_radius(db_session, "cloud-api-01", max_depth=3)
    strategies = IsolationEngine.generate_strategies(db_session, "cloud-api-01", risk, blast)
    
    assert len(strategies) == 4
    strategy_types = [s.strategy_type for s in strategies]
    assert "FULL_ISOLATION" in strategy_types
    assert "ASSET_ISOLATION" in strategy_types
    assert "DEPENDENCY_AWARE" in strategy_types
    assert "MINIMAL_ISOLATION" in strategy_types

def test_isolation_minimum_impact_optimization(db_session):
    risk = RiskEngine.calculate_asset_risk(db_session, "cloud-api-01")
    blast = BlastRadiusEngine.calculate_blast_radius(db_session, "cloud-api-01", max_depth=3)
    strategies = IsolationEngine.generate_strategies(db_session, "cloud-api-01", risk, blast)
    
    full_strat = next(s for s in strategies if s.strategy_type == "FULL_ISOLATION")
    min_strat = next(s for s in strategies if s.strategy_type == "MINIMAL_ISOLATION")

    # Verify ABRIX prefers lower-impact containment with higher utility
    assert min_strat.service_disruption_pct < full_strat.service_disruption_pct
    assert min_strat.abrix_utility_score > full_strat.abrix_utility_score
    assert any(s.recommended for s in strategies)


# =====================================================================
# 5. IMPACT & EXPLANATION ENGINE TESTS
# =====================================================================

def test_impact_engine_comparison(db_session):
    risk = RiskEngine.calculate_asset_risk(db_session, "cloud-api-01")
    blast = BlastRadiusEngine.calculate_blast_radius(db_session, "cloud-api-01", max_depth=3)
    strategies = IsolationEngine.generate_strategies(db_session, "cloud-api-01", risk, blast)
    rec = next(s for s in strategies if s.recommended)

    comparison = ImpactEngine.calculate_before_after(risk, blast, rec, strategies)
    assert "before" in comparison
    assert "after" in comparison
    assert "benchmark_comparison" in comparison
    assert comparison["benchmark_comparison"]["advantage"]["disruption_avoided_pct"] >= 0.0

def test_explanation_engine_output(db_session):
    risk = RiskEngine.calculate_asset_risk(db_session, "cloud-api-01")
    blast = BlastRadiusEngine.calculate_blast_radius(db_session, "cloud-api-01", max_depth=3)
    strategies = IsolationEngine.generate_strategies(db_session, "cloud-api-01", risk, blast)
    rec = next(s for s in strategies if s.recommended)

    explanation = ExplanationEngine.generate_explanation("cloud-api-01", risk, blast, rec, strategies)
    assert len(explanation) >= 5
    assert any("cloud-api-01" in point for point in explanation)
    assert any("disruption" in point.lower() for point in explanation)


# =====================================================================
# 6. REST API INTEGRATION TESTS
# =====================================================================

def test_api_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "HEALTHY"
    assert data["framework"] == "ABRIX"

def test_api_list_assets(client):
    res = client.get("/api/assets")
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 12
    ids = [a["id"] for a in data]
    assert "cloud-web-01" in ids
    assert "cloud-api-01" in ids
    assert "onprem-dc-01" in ids

def test_api_get_asset_by_id(client):
    res = client.get("/api/assets/cloud-db-01")
    assert res.status_code == 200
    data = res.json()
    assert data["id"] == "cloud-db-01"
    assert data["criticality"] == 10.0
    assert data["network_segment"] == "DATABASE"

def test_api_get_topology_graph(client):
    res = client.get("/api/graph")
    assert res.status_code == 200
    data = res.json()
    assert len(data["nodes"]) == 12
    assert len(data["edges"]) == 17
    assert data["summary"]["totalNodes"] == 12

def test_api_ingest_security_event(client):
    payload = {
        "source_asset": "cloud-api-01",
        "event_type": "malware_detection",
        "severity": 9.5,
        "confidence": 0.94,
        "description": "Suspicious backdoor process spawned"
    }
    res = client.post("/api/events", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["event_id"].startswith("EVT-")
    assert data["source_asset"] == "cloud-api-01"

def test_api_get_risk_endpoint(client):
    res = client.get("/api/risk/cloud-api-01")
    assert res.status_code == 200
    data = res.json()
    assert "risk_score" in data
    assert "factors" in data
    assert data["factors"]["criticality"] == 80.0

def test_api_get_blast_radius_endpoint(client):
    res = client.get("/api/blast-radius/cloud-api-01?depth=3")
    assert res.status_code == 200
    data = res.json()
    assert data["source_asset"] == "cloud-api-01"
    assert "cloud-db-01" in data["critical_assets"]

def test_api_containment_analyze(client):
    payload = {"source_asset_id": "cloud-api-01", "depth": 3}
    res = client.post("/api/containment/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["source_asset"] == "cloud-api-01"
    assert len(data["strategies"]) == 4
    assert data["recommended_strategy"]["recommended"] is True
    assert len(data["explanation"]) > 0

def test_api_containment_simulate(client):
    payload = {
        "strategy_type": "MINIMAL_ISOLATION",
        "isolated_assets": ["cloud-api-01"],
        "severed_edges": [{"source": "cloud-api-01", "target": "cloud-db-01"}],
        "reason": "Test simulation"
    }
    res = client.post("/api/containment/simulate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["action"] == "SIMULATE_CONTAINMENT"
    assert data["decision"] == "SIMULATED"

def test_api_containment_restore(client):
    res = client.post("/api/containment/restore", json={"restore_all": True})
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "SUCCESS"

def test_api_dashboard_summary(client):
    res = client.get("/api/dashboard/summary")
    assert res.status_code == 200
    data = res.json()
    assert data["total_assets"] == 12
    assert data["critical_assets_count"] >= 3

def test_api_audit_trail(client):
    res = client.get("/api/audit")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 1

def test_api_scenarios_and_run(client):
    # List scenarios
    res = client.get("/api/scenarios")
    assert res.status_code == 200
    scenarios = res.json()
    assert len(scenarios) == 4

    # Run scenario 1
    res_run = client.post("/api/scenarios/run", json={"scenario_id": "SCENARIO-1"})
    assert res_run.status_code == 200
    run_data = res_run.json()
    assert run_data["source_asset"] == "cloud-api-01"
    assert len(run_data["strategies"]) == 4

def test_api_demo_run(client):
    res = client.post("/api/demo/run")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "DEMO_COMPLETED"
    assert "analysis" in data
    assert "action_recorded" in data


# =====================================================================
# 7. EDGE CASES & INCIDENT SCENARIOS DIFFERENTIATION
# =====================================================================

def test_edge_case_unknown_asset(client):
    res = client.get("/api/risk/non-existent-server-xyz")
    assert res.status_code == 404
    assert "not found" in res.json()["detail"].lower()

def test_edge_case_invalid_event_payload(client):
    # Invalid severity > 10
    payload = {
        "source_asset": "cloud-api-01",
        "event_type": "malware_detection",
        "severity": 99.0,
        "confidence": 0.9
    }
    res = client.post("/api/events", json=payload)
    assert res.status_code == 422 # Pydantic validation error

def test_scenario_a_critical_malware(client):
    res = client.post("/api/scenarios/run", json={"scenario_id": "SCENARIO-1"})
    assert res.status_code == 200
    data = res.json()
    assert data["risk_assessment"]["risk_level"] == "CRITICAL"
    assert "cloud-db-01" in data["blast_radius"]["critical_assets"]
    assert data["recommended_strategy"]["strategy_type"] == "MINIMAL_ISOLATION"

def test_scenario_b_low_confidence_anomaly(client):
    res = client.post("/api/scenarios/run", json={"scenario_id": "SCENARIO-4"})
    assert res.status_code == 200
    data = res.json()
    assert data["risk_assessment"]["risk_score"] < 70.0 # Sub-critical
    # Low confidence does NOT isolate all workloads
    assert len(data["recommended_strategy"]["isolated_assets"]) == 0
    assert data["recommended_strategy"]["service_disruption_pct"] < 20.0

def test_scenario_c_iam_credential_compromise(client):
    res = client.post("/api/scenarios/run", json={"scenario_id": "SCENARIO-2"})
    assert res.status_code == 200
    data = res.json()
    assert data["source_asset"] == "cloud-auth-01"
    assert data["risk_assessment"]["factors"]["criticality"] == 90.0

def test_scenario_d_onprem_ransomware_lateral(client):
    res = client.post("/api/scenarios/run", json={"scenario_id": "SCENARIO-3"})
    assert res.status_code == 200
    data = res.json()
    assert data["source_asset"] == "onprem-file-01"
    assert "onprem-dc-01" in data["blast_radius"]["all_affected_assets"]

def test_api_containment_approve_lifecycle(client):
    # 1. Run scenario 1
    res_run = client.post("/api/scenarios/run", json={"scenario_id": "SCENARIO-1"})
    inc_id = res_run.json()["incident_id"]

    # 2. Approve containment
    res_app = client.post("/api/containment/approve", json={"incident_id": inc_id, "actor": "TEST_LEAD"})
    assert res_app.status_code == 200
    app_data = res_app.json()
    assert app_data["decision"] == "APPROVED"

    # 3. Check incident status
    res_inc = client.get(f"/api/incidents/{inc_id}")
    assert res_inc.status_code == 200
    assert res_inc.json()["status"] == "CONTAINED"

def test_api_reset_topology(client):
    res = client.post("/api/assets/reset")
    assert res.status_code == 200
    assert res.json()["status"] == "SUCCESS"

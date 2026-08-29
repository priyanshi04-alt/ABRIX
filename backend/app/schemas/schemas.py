from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Optional, Any
from datetime import datetime, timezone

# Asset Schemas
class AssetBase(BaseModel):
    id: str
    name: str
    type: str
    environment: str # 'cloud' | 'onprem'
    network_segment: str # 'PUBLIC' | 'DMZ' | 'APPLICATION' | 'DATABASE' | 'INTERNAL' | 'MANAGEMENT'
    criticality: float = Field(..., ge=1, le=10)
    exposure_score: float = Field(default=5.0, ge=1, le=10)
    status: str = "healthy" # 'healthy' | 'suspicious' | 'compromised' | 'isolated'
    ip_address: Optional[str] = None
    owner: Optional[str] = None
    services: List[str] = []

class AssetCreate(AssetBase):
    pass

class AssetResponse(AssetBase):
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

# Dependency Schemas
class DependencyBase(BaseModel):
    source_asset_id: str
    target_asset_id: str
    protocol: str = "TCP"
    port: int = 443
    bandwidth_cost: float = 1.0
    trust_level: float = 0.8
    is_severed: bool = False
    description: Optional[str] = None

class DependencyCreate(DependencyBase):
    pass

class DependencyResponse(DependencyBase):
    id: int

    model_config = ConfigDict(from_attributes=True)

# Graph Schema
class TopologyGraphResponse(BaseModel):
    nodes: List[AssetResponse]
    edges: List[DependencyResponse]
    summary: Dict[str, Any]

# Security Event Schemas
class SecurityEventCreate(BaseModel):
    event_id: Optional[str] = None
    source_asset: str
    event_type: str # malware_detection, brute_force, credential_compromise, lateral_movement, etc.
    severity: float = Field(..., ge=1, le=10)
    confidence: float = Field(..., ge=0.0, le=1.0)
    source: str = "EDR"
    description: Optional[str] = None
    raw_payload: Optional[Dict[str, Any]] = None

class SecurityEventResponse(SecurityEventCreate):
    event_id: str
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)

# Risk Breakdown Schema
class RiskFactors(BaseModel):
    severity: float
    criticality: float
    exposure: float
    dependency_risk: float
    confidence: float
    propagation: float

class RiskAssessmentResponse(BaseModel):
    asset_id: str
    risk_score: float # 0 - 100
    risk_level: str # 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    factors: RiskFactors
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Blast Radius Schema
class BlastRadiusResponse(BaseModel):
    source_asset: str
    direct_assets: List[str] # 1-hop reachable
    extended_assets: List[str] # multi-hop reachable
    critical_assets: List[str] # Criticality >= 8
    all_affected_assets: List[str]
    blast_radius_count: int
    max_depth: int
    propagation_paths: List[List[str]] = []
    estimated_impact: Dict[str, Any]

# Containment Strategy Schemas
class ContainmentStrategyDetail(BaseModel):
    strategy_type: str # FULL_ISOLATION, ASSET_ISOLATION, DEPENDENCY_AWARE, MINIMAL_ISOLATION
    strategy_name: str
    description: str
    isolated_assets: List[str]
    severed_dependencies: List[Dict[str, Any]]
    preserved_assets: List[str]
    preserved_dependencies: List[Dict[str, Any]]
    risk_reduction_pct: float
    service_disruption_pct: float
    containment_effectiveness: float
    critical_services_preserved_pct: float
    abrix_utility_score: float
    recommended: bool
    rationale: str

class ContainmentAnalysisRequest(BaseModel):
    source_asset_id: str
    event_id: Optional[str] = None
    depth: int = 3

class ContainmentAnalysisResponse(BaseModel):
    incident_id: Optional[str] = None
    source_asset: str
    risk_assessment: RiskAssessmentResponse
    blast_radius: BlastRadiusResponse
    strategies: List[ContainmentStrategyDetail]
    recommended_strategy: ContainmentStrategyDetail
    explanation: List[str]
    before_after_comparison: Dict[str, Any]

# Containment Actions & Simulation
class ContainmentSimulateRequest(BaseModel):
    incident_id: Optional[str] = None
    strategy_type: str
    isolated_assets: List[str]
    severed_edges: Optional[List[Dict[str, Any]]] = []
    actor: str = "SOC_ANALYST"
    reason: Optional[str] = None

class ContainmentActionResponse(BaseModel):
    action_id: str
    timestamp: datetime
    actor: str
    action: str
    target: str
    previous_state: Optional[str]
    new_state: Optional[str]
    reason: Optional[str]
    risk_score: Optional[float]
    decision: str
    status: str
    details: Optional[Dict[str, Any]] = None

    model_config = ConfigDict(from_attributes=True)

# Incident Schemas
class IncidentResponse(BaseModel):
    id: str
    source_asset_id: str
    event_id: Optional[str]
    status: str
    risk_score: float
    risk_level: str
    blast_radius_count: int
    recommended_strategy: Optional[str]
    active_strategy: Optional[str]
    details: Optional[Dict[str, Any]]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Dashboard Summary
class DashboardSummaryResponse(BaseModel):
    active_incidents_count: int
    critical_assets_count: int
    assets_at_risk_count: int
    containment_actions_count: int
    avg_risk_reduction_pct: float
    avg_service_disruption_pct: float
    total_assets: int
    healthy_assets: int
    compromised_assets: int
    isolated_assets: int
    recent_incidents: List[IncidentResponse]
    recent_actions: List[ContainmentActionResponse]
    system_health_status: str

# Demo Scenario
class DemoScenario(BaseModel):
    scenario_id: str
    name: str
    category: str
    entry_point_asset: str
    event_type: str
    severity: float
    confidence: float
    description: str
    expected_abrix_strategy: str

from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import Dict, Any, Optional
import uuid
from datetime import datetime, timezone

from app.database.database import get_db
from app.models.asset import Asset
from app.models.dependency import Dependency
from app.models.incident import Incident
from app.models.isolation import ContainmentAction
from app.schemas.schemas import (
    ContainmentAnalysisRequest,
    ContainmentAnalysisResponse,
    ContainmentSimulateRequest,
    ContainmentActionResponse
)
from app.services.risk_engine import RiskEngine
from app.services.blast_radius_engine import BlastRadiusEngine
from app.services.isolation_engine import IsolationEngine
from app.services.impact_engine import ImpactEngine
from app.services.explanation_engine import ExplanationEngine

router = APIRouter(tags=["Adaptive Containment Engine"])

@router.post("/containment/analyze", response_model=ContainmentAnalysisResponse)
def analyze_containment(req: ContainmentAnalysisRequest, db: Session = Depends(get_db)):
    """
    Core ABRIX engine: Computes risk, calculates blast radius, evaluates all 4 containment strategies,
    optimizes for minimum-impact utility, and generates natural-language explainability.
    """
    asset = db.query(Asset).filter(Asset.id == req.source_asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail=f"Source asset '{req.source_asset_id}' not found.")

    # 1. Risk Assessment
    risk = RiskEngine.calculate_asset_risk(db, req.source_asset_id)

    # 2. Blast Radius Calculation
    blast = BlastRadiusEngine.calculate_blast_radius(db, req.source_asset_id, max_depth=req.depth)

    # 3. Multi-Strategy Containment Evaluation
    strategies = IsolationEngine.generate_strategies(db, req.source_asset_id, risk, blast)
    recommended = next((s for s in strategies if s.recommended), strategies[-1])

    # 4. Before / After Benchmark Impact
    before_after = ImpactEngine.calculate_before_after(risk, blast, recommended, strategies)

    # 5. Explainability Reasoning
    explanation = ExplanationEngine.generate_explanation(req.source_asset_id, risk, blast, recommended, strategies)

    # Update or create active incident
    incident = db.query(Incident).filter(
        Incident.source_asset_id == req.source_asset_id,
        Incident.status.notin_(["RESOLVED", "CLOSED"])
    ).order_by(Incident.created_at.desc()).first()

    if not incident:
        inc_id = f"INC-{uuid.uuid4().hex[:6].upper()}"
        incident = Incident(
            id=inc_id,
            source_asset_id=req.source_asset_id,
            status="CONTAINMENT_RECOMMENDED",
            risk_score=risk.risk_score,
            risk_level=risk.risk_level,
            blast_radius_count=blast.blast_radius_count,
            recommended_strategy=recommended.strategy_type,
            details={"explanation": explanation, "strategies_count": len(strategies)}
        )
        db.add(incident)
    else:
        incident.status = "CONTAINMENT_RECOMMENDED"
        incident.risk_score = risk.risk_score
        incident.risk_level = risk.risk_level
        incident.blast_radius_count = blast.blast_radius_count
        incident.recommended_strategy = recommended.strategy_type
    
    db.commit()

    return ContainmentAnalysisResponse(
        incident_id=incident.id,
        source_asset=req.source_asset_id,
        risk_assessment=risk,
        blast_radius=blast,
        strategies=strategies,
        recommended_strategy=recommended,
        explanation=explanation,
        before_after_comparison=before_after
    )

@router.post("/containment/simulate", response_model=ContainmentActionResponse)
def simulate_containment(req: ContainmentSimulateRequest, db: Session = Depends(get_db)):
    """
    Safely simulate containment enforcement: isolates specified assets and severs target edges in simulation state.
    """
    # 1. Update isolated assets
    for asset_id in req.isolated_assets:
        asset = db.query(Asset).filter(Asset.id == asset_id).first()
        if asset:
            asset.status = "isolated"

    # 2. Update severed dependencies
    severed_count = 0
    if req.severed_edges:
        for edge_spec in req.severed_edges:
            # edge_spec may have 'id' or 'source'/'target'
            if "id" in edge_spec and isinstance(edge_spec["id"], int):
                dep = db.query(Dependency).filter(Dependency.id == edge_spec["id"]).first()
                if dep:
                    dep.is_severed = True
                    severed_count += 1
            elif "source" in edge_spec and "target" in edge_spec:
                deps = db.query(Dependency).filter(
                    Dependency.source_asset_id == edge_spec["source"],
                    Dependency.target_asset_id == edge_spec["target"]
                ).all()
                for dep in deps:
                    dep.is_severed = True
                    severed_count += 1

    action_id = f"ACT-{uuid.uuid4().hex[:6].upper()}"
    action = ContainmentAction(
        action_id=action_id,
        timestamp=datetime.now(timezone.utc),
        actor=req.actor,
        action="SIMULATE_CONTAINMENT",
        target=",".join(req.isolated_assets) if req.isolated_assets else "EDGES_ONLY",
        previous_state="ACTIVE_COMPROMISED",
        new_state="SIMULATED_ISOLATED",
        reason=req.reason or f"Enforced strategy {req.strategy_type}: {len(req.isolated_assets)} workloads isolated, {severed_count} edges severed.",
        risk_score=90.0,
        decision="SIMULATED",
        status="COMPLETED",
        details={
            "strategy_type": req.strategy_type,
            "isolated_assets": req.isolated_assets,
            "severed_edges_count": severed_count
        }
    )
    db.add(action)

    # Update incident if provided
    if req.incident_id:
        inc = db.query(Incident).filter(Incident.id == req.incident_id).first()
        if inc:
            inc.status = "CONTAINED"
            inc.active_strategy = req.strategy_type

    db.commit()
    db.refresh(action)

    return action

@router.post("/containment/approve", response_model=ContainmentActionResponse)
def approve_containment(
    incident_id: str = Body(..., embed=True),
    actor: str = Body(default="SOC_ANALYST", embed=True),
    db: Session = Depends(get_db)
):
    """Approve and formally enforce recommended containment strategy for an incident."""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail=f"Incident '{incident_id}' not found.")

    incident.status = "CONTAINED"
    
    # Isolate source asset in simulation
    source_asset = db.query(Asset).filter(Asset.id == incident.source_asset_id).first()
    prev_state = source_asset.status if source_asset else "compromised"
    if source_asset:
        source_asset.status = "isolated"

    action_id = f"ACT-{uuid.uuid4().hex[:6].upper()}"
    action = ContainmentAction(
        action_id=action_id,
        timestamp=datetime.now(timezone.utc),
        actor=actor,
        action="APPROVE_CONTAINMENT",
        target=incident.source_asset_id,
        previous_state=prev_state,
        new_state="CONTAINED_ISOLATED",
        reason=f"Approved recommended strategy {incident.recommended_strategy} for {incident.id}.",
        risk_score=incident.risk_score,
        decision="APPROVED",
        status="COMPLETED",
        details={"incident_id": incident_id, "strategy": incident.recommended_strategy}
    )
    db.add(action)
    db.commit()
    db.refresh(action)

    return action

@router.post("/containment/restore")
def restore_workload(
    asset_id: Optional[str] = Body(default=None, embed=True),
    restore_all: bool = Body(default=True, embed=True),
    db: Session = Depends(get_db)
):
    """Restore isolated workloads and re-establish severed network dependencies."""
    if restore_all or not asset_id:
        assets = db.query(Asset).filter(Asset.status.in_(["isolated", "compromised", "suspicious"])).all()
        for a in assets:
            a.status = "healthy"
        
        deps = db.query(Dependency).filter(Dependency.is_severed == True).all()
        for d in deps:
            d.is_severed = False

        incidents = db.query(Incident).filter(Incident.status.notin_(["RESOLVED", "CLOSED"])).all()
        for inc in incidents:
            inc.status = "RESOLVED"

        target_name = "ALL_WORKLOADS"
    else:
        asset = db.query(Asset).filter(Asset.id == asset_id).first()
        if asset:
            asset.status = "healthy"
        deps = db.query(Dependency).filter(
            (Dependency.source_asset_id == asset_id) | (Dependency.target_asset_id == asset_id)
        ).all()
        for d in deps:
            d.is_severed = False
        target_name = asset_id

    action_id = f"ACT-{uuid.uuid4().hex[:6].upper()}"
    action = ContainmentAction(
        action_id=action_id,
        timestamp=datetime.now(timezone.utc),
        actor="SOC_OPERATOR",
        action="RESTORE_WORKLOAD",
        target=target_name,
        previous_state="ISOLATED",
        new_state="HEALTHY_ONLINE",
        reason="Security remediation verified. Workloads and network dependencies restored.",
        risk_score=5.0,
        decision="RESTORED",
        status="COMPLETED",
        details={"restored_target": target_name}
    )
    db.add(action)
    db.commit()

    return {"status": "SUCCESS", "message": f"Successfully restored {target_name} to healthy status.", "action_id": action_id}

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import uuid
from datetime import datetime, timezone
from app.database.database import get_db
from app.models.event import SecurityEvent
from app.models.asset import Asset
from app.models.incident import Incident
from app.schemas.schemas import SecurityEventCreate, SecurityEventResponse
from app.services.risk_engine import RiskEngine

router = APIRouter(tags=["Security Events"])

@router.post("/events", response_model=SecurityEventResponse)
def ingest_event(event_in: SecurityEventCreate, db: Session = Depends(get_db)):
    """Ingest a normalized telemetry security event."""
    asset = db.query(Asset).filter(Asset.id == event_in.source_asset).first()
    if not asset:
        raise HTTPException(status_code=404, detail=f"Source asset '{event_in.source_asset}' not found.")

    event_id = event_in.event_id or f"EVT-{uuid.uuid4().hex[:6].upper()}"
    
    event = SecurityEvent(
        event_id=event_id,
        timestamp=datetime.now(timezone.utc),
        source_asset=event_in.source_asset,
        event_type=event_in.event_type,
        severity=event_in.severity,
        confidence=event_in.confidence,
        source=event_in.source,
        description=event_in.description or f"{event_in.event_type.replace('_', ' ').title()} on {event_in.source_asset}",
        raw_payload=event_in.raw_payload or {}
    )
    db.add(event)

    # Update asset status
    if event.severity >= 7.0 and event.confidence >= 0.7:
        asset.status = "compromised"
    elif event.severity >= 4.0:
        asset.status = "suspicious"

    # Compute risk score for incident creation
    risk = RiskEngine.calculate_asset_risk(db, event_in.source_asset, event=event)
    
    # Create or update active incident
    inc_id = f"INC-{uuid.uuid4().hex[:6].upper()}"
    incident = Incident(
        id=inc_id,
        source_asset_id=event_in.source_asset,
        event_id=event_id,
        status="DETECTED",
        risk_score=risk.risk_score,
        risk_level=risk.risk_level,
        details={"event_type": event.event_type, "severity": event.severity, "confidence": event.confidence}
    )
    db.add(incident)
    db.commit()
    db.refresh(event)

    return event

@router.get("/events", response_model=List[SecurityEventResponse])
def list_events(limit: int = 50, db: Session = Depends(get_db)):
    """Retrieve recent normalized security events."""
    return db.query(SecurityEvent).order_by(SecurityEvent.timestamp.desc()).limit(limit).all()

from sqlalchemy import Column, String, Float, Integer, DateTime, JSON
from datetime import datetime, timezone
from app.database.database import Base

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, index=True) # INC-001
    source_asset_id = Column(String, nullable=False, index=True)
    event_id = Column(String, nullable=True)
    status = Column(String, nullable=False, default="DETECTED")
    # Lifecycle: DETECTED, ANALYZING, RISK_ASSESSED, CONTAINMENT_RECOMMENDED, APPROVED, ISOLATING, CONTAINED, MONITORING, RESOLVED
    risk_score = Column(Float, nullable=False, default=0.0) # 0 to 100
    risk_level = Column(String, nullable=False, default="LOW") # LOW, MEDIUM, HIGH, CRITICAL
    blast_radius_count = Column(Integer, default=0)
    recommended_strategy = Column(String, nullable=True) # FULL_ISOLATION, ASSET_ISOLATION, DEPENDENCY_AWARE, MINIMAL_ISOLATION
    active_strategy = Column(String, nullable=True)
    details = Column(JSON, default=dict)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

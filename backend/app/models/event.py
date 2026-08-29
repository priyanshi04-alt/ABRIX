from sqlalchemy import Column, String, Float, DateTime, JSON
from datetime import datetime, timezone
from app.database.database import Base

class SecurityEvent(Base):
    __tablename__ = "security_events"

    event_id = Column(String, primary_key=True, index=True) # e.g. EVT-1001
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    source_asset = Column(String, nullable=False, index=True)
    event_type = Column(String, nullable=False) # malware_detection, brute_force, credential_compromise, lateral_movement, etc.
    severity = Column(Float, nullable=False) # 1 to 10
    confidence = Column(Float, nullable=False) # 0.0 to 1.0
    source = Column(String, default="EDR") # EDR, SIEM, NIDS, IAM, CloudTrail
    description = Column(String, nullable=True)
    raw_payload = Column(JSON, default=dict)

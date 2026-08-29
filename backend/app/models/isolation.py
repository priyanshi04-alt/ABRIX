from sqlalchemy import Column, Integer, String, Float, DateTime, JSON
from datetime import datetime, timezone
from app.database.database import Base

class ContainmentAction(Base):
    __tablename__ = "containment_actions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    action_id = Column(String, unique=True, index=True) # ACT-1001
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    actor = Column(String, default="ABRIX_AUTONOMOUS") # ABRIX_AUTONOMOUS, SOC_ANALYST, ADMIN
    action = Column(String, nullable=False) # ISOLATE_ASSET, ISOLATE_SEGMENT, BLOCK_CONNECTION, RESTRICT_LATERAL_MOVEMENT, QUARANTINE_WORKLOAD, RESTORE_WORKLOAD
    target = Column(String, nullable=False) # asset id or edge id or segment name
    previous_state = Column(String, nullable=True)
    new_state = Column(String, nullable=True)
    reason = Column(String, nullable=True)
    risk_score = Column(Float, nullable=True)
    decision = Column(String, default="SIMULATED") # SIMULATED, APPROVED, EXECUTED, REVERTED
    status = Column(String, default="COMPLETED")
    details = Column(JSON, default=dict)

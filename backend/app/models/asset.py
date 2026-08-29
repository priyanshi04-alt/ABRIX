from sqlalchemy import Column, String, Integer, Float, DateTime, JSON
from datetime import datetime, timezone
from app.database.database import Base

class Asset(Base):
    __tablename__ = "assets"

    id = Column(String, primary_key=True, index=True) # e.g. 'cloud-api-01'
    name = Column(String, nullable=False)
    type = Column(String, nullable=False) # e.g. 'VM', 'CONTAINER', 'DB_CLUSTER', 'GATEWAY'
    environment = Column(String, nullable=False) # 'cloud' or 'onprem'
    network_segment = Column(String, nullable=False) # 'PUBLIC', 'DMZ', 'APPLICATION', 'DATABASE', 'INTERNAL', 'MANAGEMENT'
    criticality = Column(Float, nullable=False, default=5.0) # 1 to 10
    exposure_score = Column(Float, nullable=False, default=5.0) # 1 to 10
    status = Column(String, nullable=False, default="healthy") # 'healthy', 'suspicious', 'compromised', 'isolated'
    ip_address = Column(String, nullable=True)
    owner = Column(String, nullable=True)
    services = Column(JSON, default=list) # List of service names e.g. ['nginx', 'fastapi']
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

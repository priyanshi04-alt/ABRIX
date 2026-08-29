from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey
from app.database.database import Base

class Dependency(Base):
    __tablename__ = "dependencies"

    id = Column(Integer, primary_key=True, autoincrement=True)
    source_asset_id = Column(String, ForeignKey("assets.id"), nullable=False, index=True)
    target_asset_id = Column(String, ForeignKey("assets.id"), nullable=False, index=True)
    protocol = Column(String, default="TCP") # HTTPS, gRPC, JDBC, SSH, SMB, LDAP, REDIS
    port = Column(Integer, default=443)
    bandwidth_cost = Column(Float, default=1.0) # Business impact cost if cut (0.1 to 1.0)
    trust_level = Column(Float, default=0.8) # 0.0 to 1.0 (lower trust = higher propagation probability)
    is_severed = Column(Boolean, default=False)
    description = Column(String, nullable=True)

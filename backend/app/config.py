import os
from pydantic import BaseModel

class Settings(BaseModel):
    PROJECT_NAME: str = "ABRIX"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./abrix.db")
    
    # Risk Engine Weights
    WEIGHT_SEVERITY: float = 0.30
    WEIGHT_CRITICALITY: float = 0.20
    WEIGHT_EXPOSURE: float = 0.15
    WEIGHT_DEPENDENCY_RISK: float = 0.15
    WEIGHT_CONFIDENCE: float = 0.10
    WEIGHT_PROPAGATION: float = 0.10
    
    # Containment Utility Penalty Weights
    ALPHA_RISK_REDUCTION: float = 1.0
    BETA_DISRUPTION_PENALTY: float = 0.65
    GAMMA_CRITICAL_IMPACT_PENALTY: float = 1.2

settings = Settings()

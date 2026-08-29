from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.schemas import RiskAssessmentResponse
from app.services.risk_engine import RiskEngine

router = APIRouter(tags=["Risk Assessment Engine"])

@router.get("/risk/{asset_id}", response_model=RiskAssessmentResponse)
def get_asset_risk(asset_id: str, db: Session = Depends(get_db)):
    """Calculate and return transparent multi-factor risk assessment for an asset."""
    try:
        return RiskEngine.calculate_asset_risk(db, asset_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

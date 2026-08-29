from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.schemas import BlastRadiusResponse
from app.services.blast_radius_engine import BlastRadiusEngine

router = APIRouter(tags=["Blast Radius Engine"])

@router.get("/blast-radius/{asset_id}", response_model=BlastRadiusResponse)
def get_blast_radius(asset_id: str, depth: int = Query(default=3, ge=1, le=6), db: Session = Depends(get_db)):
    """Calculate and return attack blast radius and downstream critical asset exposure."""
    try:
        return BlastRadiusEngine.calculate_blast_radius(db, asset_id, max_depth=depth)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

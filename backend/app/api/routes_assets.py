from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.database.database import get_db
from app.database.seed import seed_database
from app.models.asset import Asset
from app.models.dependency import Dependency
from app.schemas.schemas import AssetResponse, DependencyResponse, TopologyGraphResponse
from app.services.dependency_engine import DependencyEngine

router = APIRouter(tags=["Assets & Topology"])

@router.get("/assets", response_model=List[AssetResponse])
def list_assets(db: Session = Depends(get_db)):
    """Retrieve all simulated datacenter assets."""
    return db.query(Asset).all()

@router.get("/assets/{asset_id}", response_model=AssetResponse)
def get_asset(asset_id: str, db: Session = Depends(get_db)):
    """Retrieve a specific datacenter asset by ID."""
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail=f"Asset '{asset_id}' not found.")
    return asset

@router.post("/assets/reset")
def reset_datacenter(db: Session = Depends(get_db)):
    """Reset the hybrid datacenter topology and state to initial healthy baseline."""
    seed_database(db, reset=True)
    return {"status": "SUCCESS", "message": "Hybrid datacenter topology reset to healthy baseline."}

@router.get("/graph", response_model=TopologyGraphResponse)
def get_topology_graph(db: Session = Depends(get_db)):
    """Retrieve complete datacenter topology graph including assets and dependencies."""
    assets = db.query(Asset).all()
    dependencies = db.query(Dependency).all()
    
    total_assets = len(assets)
    compromised_count = sum(1 for a in assets if a.status == "compromised")
    isolated_count = sum(1 for a in assets if a.status == "isolated")
    severed_count = sum(1 for d in dependencies if d.is_severed)

    summary = {
        "totalNodes": total_assets,
        "activeNodes": total_assets - isolated_count,
        "compromisedNodes": compromised_count,
        "isolatedNodes": isolated_count,
        "totalEdges": len(dependencies),
        "activeEdges": len(dependencies) - severed_count,
        "severedEdges": severed_count,
        "cloudNodes": sum(1 for a in assets if a.environment == "cloud"),
        "onpremNodes": sum(1 for a in assets if a.environment == "onprem")
    }

    return TopologyGraphResponse(
        nodes=assets,
        edges=dependencies,
        summary=summary
    )

@router.get("/graph/{asset_id}")
def get_asset_neighborhood(asset_id: str, db: Session = Depends(get_db)):
    """Retrieve 1-hop upstream and downstream neighborhood for a specific asset."""
    G = DependencyEngine.build_graph(db, include_severed=True)
    if not G.has_node(asset_id):
        raise HTTPException(status_code=404, detail=f"Asset '{asset_id}' not found in graph.")

    downstream = DependencyEngine.get_direct_downstream(G, asset_id)
    upstream = DependencyEngine.get_direct_upstream(G, asset_id)

    return {
        "asset_id": asset_id,
        "upstream_nodes": upstream,
        "downstream_nodes": downstream,
        "total_connected": len(downstream) + len(upstream)
    }

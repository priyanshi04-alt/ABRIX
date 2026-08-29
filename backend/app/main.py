from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database.database import engine, Base, SessionLocal
from app.database.seed import seed_database

# Import routers
from app.api.routes_assets import router as assets_router
from app.api.routes_events import router as events_router
from app.api.routes_incidents import router as incidents_router
from app.api.routes_risk import router as risk_router
from app.api.routes_blast_radius import router as blast_radius_router
from app.api.routes_containment import router as containment_router
from app.api.routes_dashboard import router as dashboard_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables and seed hybrid datacenter dataset
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield

app = FastAPI(
    title="ABRIX — Adaptive Blast-Radius Isolation Framework",
    description="Minimum-Impact Attack Containment & Graph-Cut Optimization for Hybrid Datacenters",
    version=settings.VERSION,
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health endpoint
@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "HEALTHY",
        "framework": "ABRIX",
        "version": settings.VERSION,
        "mode": "Simulated Hybrid Datacenter"
    }

# Register API routers
app.include_router(assets_router, prefix="/api")
app.include_router(events_router, prefix="/api")
app.include_router(incidents_router, prefix="/api")
app.include_router(risk_router, prefix="/api")
app.include_router(blast_radius_router, prefix="/api")
app.include_router(containment_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

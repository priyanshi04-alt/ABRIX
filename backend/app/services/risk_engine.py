from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.config import settings
from app.models.asset import Asset
from app.models.event import SecurityEvent
from app.schemas.schemas import RiskAssessmentResponse, RiskFactors
from app.services.dependency_engine import DependencyEngine
from datetime import datetime, timezone

class RiskEngine:
    """
    Computes transparent, multi-factor risk scores based on threat intelligence,
    asset criticality, network exposure, and dependency graph topology.
    """

    @staticmethod
    def classify_risk(score: float) -> str:
        if score >= 75.0:
            return "CRITICAL"
        elif score >= 50.0:
            return "HIGH"
        elif score >= 25.0:
            return "MEDIUM"
        else:
            return "LOW"

    @classmethod
    def calculate_asset_risk(
        cls,
        db: Session,
        asset_id: str,
        event: Optional[SecurityEvent] = None,
        threat_severity: Optional[float] = None,
        confidence: Optional[float] = None
    ) -> RiskAssessmentResponse:
        asset = db.query(Asset).filter(Asset.id == asset_id).first()
        if not asset:
            raise ValueError(f"Asset '{asset_id}' not found in hybrid datacenter.")

        G = DependencyEngine.build_graph(db)

        # 1. Threat Severity Factor (0 - 100)
        if threat_severity is not None:
            norm_severity = min(max(threat_severity * 10.0, 0.0), 100.0)
        elif event is not None:
            norm_severity = min(max(event.severity * 10.0, 0.0), 100.0)
        else:
            # Baseline asset risk based on recent status
            status_severity_map = {
                "healthy": 10.0,
                "suspicious": 50.0,
                "compromised": 90.0,
                "isolated": 20.0
            }
            norm_severity = status_severity_map.get(asset.status, 20.0)

        # 2. Asset Criticality Factor (0 - 100)
        norm_criticality = min(max(asset.criticality * 10.0, 0.0), 100.0)

        # 3. Network Exposure Factor (0 - 100)
        segment_exposure_map = {
            "PUBLIC": 95.0,
            "DMZ": 85.0,
            "APPLICATION": 60.0,
            "DATABASE": 30.0,
            "INTERNAL": 45.0,
            "MANAGEMENT": 50.0
        }
        segment_base = segment_exposure_map.get(asset.network_segment, 50.0)
        norm_exposure = min(max((segment_base * 0.6 + asset.exposure_score * 4.0), 0.0), 100.0)

        # 4. Dependency Risk Factor (0 - 100)
        norm_dep_risk = DependencyEngine.get_dependency_risk(G, asset_id)

        # 5. Detection Confidence Factor (0 - 100)
        if confidence is not None:
            norm_confidence = min(max(confidence * 100.0, 0.0), 100.0)
        elif event is not None:
            norm_confidence = min(max(event.confidence * 100.0, 0.0), 100.0)
        else:
            norm_confidence = 80.0 # Default confidence

        # 6. Propagation Potential Factor (0 - 100)
        norm_propagation = DependencyEngine.get_propagation_potential(G, asset_id)

        # Weighted calculation
        raw_score = (
            settings.WEIGHT_SEVERITY * norm_severity +
            settings.WEIGHT_CRITICALITY * norm_criticality +
            settings.WEIGHT_EXPOSURE * norm_exposure +
            settings.WEIGHT_DEPENDENCY_RISK * norm_dep_risk +
            settings.WEIGHT_CONFIDENCE * norm_confidence +
            settings.WEIGHT_PROPAGATION * norm_propagation
        )

        final_score = round(min(max(raw_score, 0.0), 100.0), 1)
        risk_level = cls.classify_risk(final_score)

        factors = RiskFactors(
            severity=round(norm_severity, 1),
            criticality=round(norm_criticality, 1),
            exposure=round(norm_exposure, 1),
            dependency_risk=round(norm_dep_risk, 1),
            confidence=round(norm_confidence, 1),
            propagation=round(norm_propagation, 1)
        )

        return RiskAssessmentResponse(
            asset_id=asset_id,
            risk_score=final_score,
            risk_level=risk_level,
            factors=factors,
            timestamp=datetime.now(timezone.utc)
        )

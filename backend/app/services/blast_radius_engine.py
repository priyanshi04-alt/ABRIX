from typing import Dict, List, Any
import networkx as nx
from sqlalchemy.orm import Session
from app.models.asset import Asset
from app.schemas.schemas import BlastRadiusResponse
from app.services.dependency_engine import DependencyEngine

class BlastRadiusEngine:
    """
    Computes direct, extended, and critical blast radius from a compromised patient-zero asset.
    """

    @classmethod
    def calculate_blast_radius(
        cls,
        db: Session,
        source_asset_id: str,
        max_depth: int = 3
    ) -> BlastRadiusResponse:
        asset = db.query(Asset).filter(Asset.id == source_asset_id).first()
        if not asset:
            raise ValueError(f"Source asset '{source_asset_id}' not found.")

        G = DependencyEngine.build_graph(db)

        if not G.has_node(source_asset_id):
            return BlastRadiusResponse(
                source_asset=source_asset_id,
                direct_assets=[],
                extended_assets=[],
                critical_assets=[],
                all_affected_assets=[],
                blast_radius_count=0,
                max_depth=0,
                propagation_paths=[],
                estimated_impact={
                    "total_affected": 0,
                    "critical_count": 0,
                    "affected_segments": [],
                    "total_services_exposed": 0
                }
            )

        # 1. Direct blast radius (1-hop downstream)
        direct_assets = list(G.successors(source_asset_id))

        # 2. Reachable subgraph / extended blast radius
        reach_info = DependencyEngine.get_reachable_subgraph(G, source_asset_id, max_depth=max_depth)
        reachable_nodes = reach_info["reachable_nodes"]
        distances = reach_info["distances"]
        paths = reach_info["paths"]

        # Extended assets are those with distance >= 2
        extended_assets = [n for n in reachable_nodes if distances.get(n, 0) >= 2]

        # 3. Critical assets downstream (criticality >= 8.0)
        critical_assets = []
        all_affected = reachable_nodes.copy()
        
        affected_segments = set()
        total_services = 0

        for node_id in all_affected:
            node_data = G.nodes.get(node_id, {})
            crit = node_data.get("criticality", 0.0)
            if crit >= 8.0:
                critical_assets.append(node_id)
            seg = node_data.get("network_segment")
            if seg:
                affected_segments.add(seg)
            services = node_data.get("services", [])
            total_services += len(services)

        max_reach_depth = max(distances.values()) if distances else 0

        estimated_impact = {
            "total_affected_assets": len(all_affected),
            "critical_assets_count": len(critical_assets),
            "affected_segments": sorted(list(affected_segments)),
            "total_services_exposed": total_services,
            "max_propagation_depth": max_reach_depth
        }

        return BlastRadiusResponse(
            source_asset=source_asset_id,
            direct_assets=direct_assets,
            extended_assets=extended_assets,
            critical_assets=critical_assets,
            all_affected_assets=all_affected,
            blast_radius_count=len(all_affected),
            max_depth=max_reach_depth,
            propagation_paths=paths[:10], # Top 10 paths for visualization
            estimated_impact=estimated_impact
        )

import networkx as nx
from typing import Dict, List, Set, Tuple, Optional, Any
from sqlalchemy.orm import Session
from app.models.asset import Asset
from app.models.dependency import Dependency

class DependencyEngine:
    """
    Constructs and queries the hybrid datacenter dependency graph using NetworkX.
    Nodes represent assets with attributes (criticality, environment, segment, status).
    Directed edges represent operational/data dependencies and propagation vectors.
    """

    @staticmethod
    def build_graph(db: Session, include_severed: bool = False) -> nx.DiGraph:
        G = nx.DiGraph()
        
        assets = db.query(Asset).all()
        for asset in assets:
            G.add_node(
                asset.id,
                name=asset.name,
                type=asset.type,
                environment=asset.environment,
                network_segment=asset.network_segment,
                criticality=asset.criticality,
                exposure_score=asset.exposure_score,
                status=asset.status,
                ip_address=asset.ip_address,
                services=asset.services or []
            )

        query = db.query(Dependency)
        if not include_severed:
            query = query.filter(Dependency.is_severed == False)
            
        dependencies = query.all()
        for dep in dependencies:
            if G.has_node(dep.source_asset_id) and G.has_node(dep.target_asset_id):
                G.add_edge(
                    dep.source_asset_id,
                    dep.target_asset_id,
                    id=dep.id,
                    protocol=dep.protocol,
                    port=dep.port,
                    bandwidth_cost=dep.bandwidth_cost,
                    trust_level=dep.trust_level,
                    is_severed=dep.is_severed,
                    description=dep.description
                )
        return G

    @staticmethod
    def get_direct_downstream(G: nx.DiGraph, asset_id: str) -> List[str]:
        if not G.has_node(asset_id):
            return []
        return list(G.successors(asset_id))

    @staticmethod
    def get_direct_upstream(G: nx.DiGraph, asset_id: str) -> List[str]:
        if not G.has_node(asset_id):
            return []
        return list(G.predecessors(asset_id))

    @staticmethod
    def get_reachable_subgraph(G: nx.DiGraph, source_id: str, max_depth: int = 4) -> Dict[str, Any]:
        if not G.has_node(source_id):
            return {"reachable_nodes": [], "distances": {}, "paths": []}

        # Compute shortest paths from source up to max_depth
        lengths = nx.single_source_shortest_path_length(G, source_id, cutoff=max_depth)
        reachable = [node for node in lengths.keys() if node != source_id]
        
        paths = []
        for target in reachable:
            try:
                all_paths = list(nx.all_simple_paths(G, source_id, target, cutoff=max_depth))
                paths.extend(all_paths)
            except Exception:
                pass

        return {
            "reachable_nodes": reachable,
            "distances": lengths,
            "paths": paths
        }

    @staticmethod
    def get_propagation_potential(G: nx.DiGraph, asset_id: str) -> float:
        """
        Calculates propagation potential (0-100) based on out-degree, trust levels, and segment traversal.
        """
        if not G.has_node(asset_id):
            return 0.0
        
        successors = list(G.successors(asset_id))
        if not successors:
            return 10.0 # Isolated leaf node
        
        # High out-degree and low trust level increase propagation
        edge_risks = []
        for succ in successors:
            edge_data = G.get_edge_data(asset_id, succ)
            trust = edge_data.get("trust_level", 0.8)
            # Low trust = high exploitability/propagation ease
            traversal_ease = (1.0 - trust * 0.5) * 10.0
            edge_risks.append(traversal_ease)
        
        avg_ease = sum(edge_risks) / len(edge_risks) if edge_risks else 5.0
        degree_factor = min(len(successors) * 15.0, 50.0)
        
        score = min(avg_ease * 5.0 + degree_factor, 100.0)
        return round(score, 1)

    @staticmethod
    def get_dependency_risk(G: nx.DiGraph, asset_id: str) -> float:
        """
        Calculates downstream asset risk based on reachable critical nodes.
        """
        if not G.has_node(asset_id):
            return 0.0

        lengths = nx.single_source_shortest_path_length(G, asset_id, cutoff=3)
        downstream = [n for n in lengths.keys() if n != asset_id]
        if not downstream:
            return 10.0

        criticalities = []
        for n in downstream:
            crit = G.nodes[n].get("criticality", 5.0)
            dist = lengths[n]
            # Attenuation with distance
            weighted_crit = (crit * 10.0) / (dist ** 0.5)
            criticalities.append(weighted_crit)

        max_risk = max(criticalities) if criticalities else 0.0
        avg_risk = sum(criticalities) / len(criticalities) if criticalities else 0.0
        
        score = min(0.6 * max_risk + 0.4 * avg_risk, 100.0)
        return round(score, 1)

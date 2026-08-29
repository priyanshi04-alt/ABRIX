from typing import Dict, Any, List
from app.schemas.schemas import RiskAssessmentResponse, BlastRadiusResponse, ContainmentStrategyDetail

class ImpactEngine:
    """
    Computes comparative before vs after impact metrics and benchmarks
    Traditional Blanket Isolation against ABRIX Adaptive Minimum-Impact Containment.
    """

    @staticmethod
    def calculate_before_after(
        risk: RiskAssessmentResponse,
        blast: BlastRadiusResponse,
        recommended: ContainmentStrategyDetail,
        all_strategies: List[ContainmentStrategyDetail]
    ) -> Dict[str, Any]:
        # Traditional baseline strategy is FULL_ISOLATION
        trad_strat = next((s for s in all_strategies if s.strategy_type == "FULL_ISOLATION"), all_strategies[0])

        before_state = {
            "risk_score": risk.risk_score,
            "risk_level": risk.risk_level,
            "affected_assets_count": blast.blast_radius_count + 1,
            "critical_assets_exposed": len(blast.critical_assets),
            "service_disruption_pct": 0.0,
            "operational_services_pct": 100.0,
        }

        # After ABRIX containment
        residual_risk = round(max(risk.risk_score * (1.0 - recommended.risk_reduction_pct / 100.0), 4.0), 1)
        after_state = {
            "risk_score": residual_risk,
            "risk_level": "LOW" if residual_risk < 25.0 else ("MEDIUM" if residual_risk < 50.0 else "HIGH"),
            "assets_isolated": len(recommended.isolated_assets),
            "edges_severed": len(recommended.severed_dependencies),
            "critical_assets_exposed": 0,
            "service_disruption_pct": recommended.service_disruption_pct,
            "operational_services_pct": round(100.0 - recommended.service_disruption_pct, 1),
            "risk_reduction_achieved_pct": recommended.risk_reduction_pct
        }

        # Side-by-side comparison table
        comparison = {
            "traditional": {
                "strategy_name": "Traditional Blanket Quarantine",
                "residual_risk_pct": round(100.0 - trad_strat.risk_reduction_pct, 1),
                "assets_isolated_count": len(trad_strat.isolated_assets),
                "edges_severed_count": len(trad_strat.severed_dependencies),
                "service_disruption_pct": trad_strat.service_disruption_pct,
                "critical_services_preserved_pct": trad_strat.critical_services_preserved_pct,
                "availability_score": round(100.0 - trad_strat.service_disruption_pct, 1)
            },
            "abrix": {
                "strategy_name": recommended.strategy_name,
                "residual_risk_pct": round(100.0 - recommended.risk_reduction_pct, 1),
                "assets_isolated_count": len(recommended.isolated_assets),
                "edges_severed_count": len(recommended.severed_dependencies),
                "service_disruption_pct": recommended.service_disruption_pct,
                "critical_services_preserved_pct": recommended.critical_services_preserved_pct,
                "availability_score": round(100.0 - recommended.service_disruption_pct, 1)
            },
            "advantage": {
                "disruption_avoided_pct": round(max(trad_strat.service_disruption_pct - recommended.service_disruption_pct, 0.0), 1),
                "hosts_spared_count": max(len(trad_strat.isolated_assets) - len(recommended.isolated_assets), 0),
                "links_preserved_count": max(len(trad_strat.severed_dependencies) - len(recommended.severed_dependencies), 0),
                "utility_delta": round(recommended.abrix_utility_score - trad_strat.abrix_utility_score, 1)
            }
        }

        return {
            "before": before_state,
            "after": after_state,
            "benchmark_comparison": comparison
        }

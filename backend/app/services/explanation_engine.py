from typing import List
from app.schemas.schemas import RiskAssessmentResponse, BlastRadiusResponse, ContainmentStrategyDetail

class ExplanationEngine:
    """
    Generates explainable, deterministic natural-language reasoning
    for SOC analysts and cybersecurity audit compliance.
    """

    @staticmethod
    def generate_explanation(
        source_asset_id: str,
        risk: RiskAssessmentResponse,
        blast: BlastRadiusResponse,
        recommended: ContainmentStrategyDetail,
        all_strategies: List[ContainmentStrategyDetail]
    ) -> List[str]:
        trad_strat = next((s for s in all_strategies if s.strategy_type == "FULL_ISOLATION"), all_strategies[0])
        disruption_avoided = round(max(trad_strat.service_disruption_pct - recommended.service_disruption_pct, 0.0), 1)

        points = []
        
        # 1. Risk level & score context
        points.append(
            f"Asset '{source_asset_id}' has an evaluated {risk.risk_level} risk score of {risk.risk_score}/100 "
            f"(Threat Severity: {risk.factors.severity}, Criticality: {risk.factors.criticality})."
        )

        # 2. Detection confidence
        points.append(
            f"Security detection confidence is {risk.factors.confidence}%, with an asset exposure score of {risk.factors.exposure}."
        )

        # 3. Blast radius & critical assets
        if blast.critical_assets:
            crit_names = ", ".join(blast.critical_assets[:3])
            points.append(
                f"Attack blast radius encompasses {blast.blast_radius_count} downstream nodes across {blast.max_depth} hops, "
                f"directly threatening critical vaults ({crit_names})."
            )
        else:
            points.append(
                f"Blast radius analysis identified {blast.blast_radius_count} reachable workloads without direct high-value vault exposure."
            )

        # 4. Blanket isolation cost
        points.append(
            f"Traditional blanket segment quarantine would forcefully isolate {len(trad_strat.isolated_assets)} workloads "
            f"and cause {trad_strat.service_disruption_pct}% collateral business disruption."
        )

        # 5. Targeted containment decision
        points.append(
            f"ABRIX selected '{recommended.strategy_name}' ({recommended.strategy_type}), surgically isolating {len(recommended.isolated_assets)} asset(s) "
            f"and severing {len(recommended.severed_dependencies)} high-risk traversal vector(s)."
        )

        # 6. Impact reduction quantified
        points.append(
            f"This achieves {recommended.risk_reduction_pct}% threat containment while avoiding {disruption_avoided}% unnecessary service disruption "
            f"and preserving {recommended.critical_services_preserved_pct}% critical application availability."
        )

        return points

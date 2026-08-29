# ABRIX Mathematical Formulation & Containment Algorithm

## 1. Mathematical Formulation

Let the datacenter environment be modeled as a directed multi-attribute dependency graph:
$$G = (V, E)$$
where:
* $V = \{v_1, v_2, \dots, v_n\}$ is the set of datacenter workloads.
* Each node $v_i$ has attributes:
  * $C(v_i) \in [1, 10]$: Asset criticality score.
  * $E(v_i) \in [1, 10]$: Network exposure score.
  * $S(v_i) \in \{\text{healthy}, \text{suspicious}, \text{compromised}, \text{isolated}\}$: Operational state.
* $E = \{e_1, e_2, \dots, e_m\} \subseteq V \times V$ is the set of directed communication dependencies.
* Each edge $e_{ij} = (v_i, v_j)$ has attributes:
  * $w(e_{ij}) \in (0, 1]$: Bandwidth / business operational weight.
  * $\tau(e_{ij}) \in (0, 1]$: Trust score (lower trust = higher exploitability).

---

## 2. Multi-Factor Risk Assessment

Given an incident event $T = (\sigma, \kappa)$ where $\sigma \in [1, 10]$ is threat severity and $\kappa \in [0, 1]$ is detection confidence on source asset $v_0$:

$$\text{Risk}(v_0) = w_1 \cdot \text{Norm}(\sigma) + w_2 \cdot \text{Norm}(C(v_0)) + w_3 \cdot \text{Norm}(E(v_0)) + w_4 \cdot R_{\text{dep}}(v_0) + w_5 \cdot \text{Norm}(\kappa) + w_6 \cdot P_{\text{prop}}(v_0)$$

Default calibrated weights:
$$w_1 = 0.30, \quad w_2 = 0.20, \quad w_3 = 0.15, \quad w_4 = 0.15, \quad w_5 = 0.10, \quad w_6 = 0.10$$

### Downstream Dependency Risk:
$$R_{\text{dep}}(v_0) = 0.6 \cdot \max_{u \in \text{Reach}(v_0)} \left( \frac{10 \cdot C(u)}{\sqrt{d(v_0, u)}} \right) + 0.4 \cdot \text{Avg}_{u \in \text{Reach}(v_0)} \left( \frac{10 \cdot C(u)}{\sqrt{d(v_0, u)}} \right)$$

---

## 3. Blast Radius Traversal

Let $\text{Reach}_k(v_0)$ be the set of reachable nodes within hop horizon $k$:
$$\text{Reach}_k(v_0) = \{u \in V \mid d_G(v_0, u) \le k\}$$

The Critical Blast Radius $B_{\text{crit}}(v_0)$ is defined as:
$$B_{\text{crit}}(v_0) = \{u \in \text{Reach}_k(v_0) \mid C(u) \ge 8.0\}$$

---

## 4. Minimum-Impact Graph-Cut Optimization

ABRIX seeks a containment cut $\mathcal{C} = (V_{\text{iso}}, E_{\text{sev}})$ that maximizes the utility objective function:

$$\max_{\mathcal{C}} \mathcal{U}(\mathcal{C}) = \alpha \cdot \mathcal{R}_{\text{mitigated}}(\mathcal{C}) - \beta \cdot \mathcal{D}_{\text{disruption}}(\mathcal{C}) + \gamma \cdot \mathcal{A}_{\text{critical}}(\mathcal{C})$$

where:
* $\mathcal{R}_{\text{mitigated}}(\mathcal{C}) \in [0, 100]$: Estimated attack containment effectiveness.
* $\mathcal{D}_{\text{disruption}}(\mathcal{C}) = \left(\frac{|V_{\text{iso}}|}{|V|} \cdot 40\% + \frac{|E_{\text{sev}}|}{|E|} \cdot 60\%\right)$: Normalized operational disruption cost.
* $\mathcal{A}_{\text{critical}}(\mathcal{C})$: Critical asset preservation bonus.
* $\alpha = 1.0, \beta = 0.65, \gamma = 1.2$.

---

## 5. Main Algorithm Pseudocode

```text
INPUT:
    security_event (source_asset v0, severity sigma, confidence kappa)
    hybrid_graph G = (V, E)
    asset_metadata {criticality, exposure, segment}

1. Normalize security_event into standard telemetry record.
2. Calculate Multi-Factor Risk Score:
       Risk(v0) = WeightedSum(sigma, Criticality(v0), Exposure(v0), DepRisk(v0), kappa, Propagation(v0))
3. Traverse dependency graph G from v0 up to horizon depth k:
       DirectAssets = Successors(G, v0)
       ReachableNodes = BFS_Reachable(G, v0, depth=k)
       CriticalDownstream = {u in ReachableNodes | Criticality(u) >= 8.0}
4. Formulate Candidate Strategies:
       Strategy 1: Full Segment Quarantine (Isolate all nodes in Segment(v0))
       Strategy 2: Standalone Asset Quarantine (Isolate only v0)
       Strategy 3: Dependency-Aware Path Defense (Isolate v0 + cut high-risk traversal to CriticalDownstream)
       Strategy 4: ABRIX Adaptive Minimum-Impact Containment (Pinpoint graph-cut on dangerous protocol edges)
5. For each Strategy S:
       Calculate ThreatContainedPct(S)
       Calculate ServiceDisruptionPct(S)
       Calculate UtilityScore(S) = ThreatContained - 0.65 * Disruption + Bonus
6. Select S_opt = argmax(UtilityScore(S))
7. Generate natural-language explainability reasoning.
8. Enforce S_opt in simulation state:
       Update status of isolated nodes to 'isolated'
       Update is_severed = True for cut edges
9. Record immutable audit event in containment_actions table.

OUTPUT:
    risk_assessment
    blast_radius
    candidate_strategies
    recommended_strategy
    before_after_comparison
    explanation
```

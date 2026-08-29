# ABRIX Containment Algorithms & Mathematical Formulation

## 1. Problem Formulation

Let a hybrid datacenter topology be modeled as a directed, attributed graph:

$$G = (V, E, W_V, W_E, Z)$$

Where:
* $V = \{v_1, v_2, \dots, v_n\}$ is the set of compute nodes (VMs, containers, cloud instances, databases).
* $E \subseteq V \times V$ is the set of communication channels / network edges.
* $W_V: V \to \mathbb{R}^+$ assigns asset criticality and vulnerability scores to each node.
* $W_E: E \to \mathbb{R}^+$ assigns business traffic importance and bandwidth volume to each edge.
* $Z: V \to \mathcal{Z}$ maps each node to a security zone (DMZ, App, Data, VPC, Management).

Given an attack scenario $S = (u_{\text{entry}}, \text{Type}, \text{TTL})$, the objective is to determine a containment action $\mathcal{A} = (V_{\text{iso}}, E_{\text{cut}})$ where $V_{\text{iso}} \subseteq V$ and $E_{\text{cut}} \subseteq E$.

---

## 2. Objective Function: Minimum-Impact Containment

The global loss function $\mathcal{L}(\mathcal{A})$ to be minimized is defined as:

$$\min_{\mathcal{A}} \mathcal{L}(\mathcal{A}) = \alpha \cdot \mathcal{R}_{\text{residual}}(G, \mathcal{A}, S) + \beta \cdot \mathcal{D}_{\text{disruption}}(G, \mathcal{A}) + \gamma \cdot \text{Cost}(\mathcal{A})$$

Subject to:
1. **Safety Constraint:** $\text{Reachability}(u_{\text{entry}}, v_t, G \setminus \mathcal{A}) = 0 \quad \forall v_t \in V_{\text{critical}}$
2. **Zone Policy Constraint:** No cross-zone unauthorized traversal allowed.

Where:
* $\mathcal{R}_{\text{residual}}$: The residual security risk (uncontained blast-radius exposure).
* $\mathcal{D}_{\text{disruption}}$: The loss in operational bandwidth and broken business dependencies:
  $$\mathcal{D}_{\text{disruption}} = \sum_{e \in E_{\text{cut}}} W_E(e) + \sum_{v \in V_{\text{iso}}} W_V(v)$$
* $\alpha, \beta, \gamma$: Weighting hyper-parameters configuring SOC policy (security-focused vs availability-focused).

---

## 3. Algorithm Strategy Taxonomy

ABRIX implements a pluggable strategy interface (`ContainmentStrategy`) with four core strategies:

### 3.1 Strategy 1: Full Isolation (Baseline / Traditional)
- **Concept:** Disconnects all incident edges $(u, v)$ and $(v, u)$ connected to the infected node $u$, or halts the VM.
- **Complexity:** $\mathcal{O}(|E|)$
- **Characteristics:** $100\%$ attack containment for direct edges, but causes maximum service disruption.

### 3.2 Strategy 2: Neighborhood Quarantine ($k$-Hop)
- **Concept:** Identifies all nodes within $k$ hops from $u$ and isolates the entire neighborhood perimeter.
- **Complexity:** $\mathcal{O}(|V| + |E|)$ via Breadth-First Search (BFS).
- **Characteristics:** Protects against fast spreading attacks, but significantly magnifies collateral downtime.

### 3.3 Strategy 3: Risk-Aware Edge Pruning
- **Concept:** Evaluates edge vulnerability ratings and node criticality. Severing only edges that lead to high-value assets ($\text{Criticality} \ge \theta$), leaving low-risk analytics/read-only replicas untouched.
- **Complexity:** $\mathcal{O}(|E| \log |V|)$ Dijkstra-based risk traversal.

### 3.4 Strategy 4: Adaptive Minimum-Impact Optimization (ABRIX Core)
- **Concept:** Employs a multi-objective min-cut heuristic that identifies the minimal cut-set of edges partitioning compromised components from critical databases while maximizing the network flow of legitimate business operations.
- **Status:** Initial heuristic foundation provided in this release; advanced LP/ILP formulation and reinforcement-learning extensions are part of the research roadmap.

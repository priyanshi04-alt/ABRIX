# ABRIX Architecture Specification

## 1. System Overview

**ABRIX** (Adaptive Blast-Radius Isolation Framework for Minimum-Impact Attack Containment in Hybrid Datacenters) is an autonomous cyber defense decision framework designed to contain active cyberattacks across heterogeneous cloud and on-premises environments while strictly minimizing collateral disruption to critical enterprise services.

```
                +----------------------+
                |   Security Events    |
                |  Alerts / Telemetry  |
                +----------+-----------+
                           |
                           v
                +----------------------+
                | Event Normalization   |
                +----------+-----------+
                           |
                           v
                +----------------------+
                | Risk Assessment Engine|
                |                      |
                | Severity             |
                | Asset Criticality    |
                | Exposure             |
                | Dependency Risk      |
                | Confidence           |
                +----------+-----------+
                           |
                           v
                +----------------------+
                | Dependency / Graph   |
                | Analysis Engine      |
                +----------+-----------+
                           |
                           v
                +----------------------+
                | Blast Radius Engine  |
                +----------+-----------+
                           |
                           v
                +----------------------+
                | Adaptive Isolation   |
                | Policy Engine        |
                +----------+-----------+
                           |
                           v
                +----------------------+
                | Impact Minimization  |
                | Engine               |
                +----------+-----------+
                           |
                           v
          +----------------+----------------+
          |                                 |
          v                                 v
+----------------------+          +----------------------+
| Isolation Simulator  |          | Explainability       |
|                      |          | / Decision Engine    |
+----------+-----------+          +----------+-----------+
           |                                 |
           +----------------+----------------+
                            |
                            v
                  +----------------------+
                  | ABRIX Dashboard      |
                  +----------------------+
```

---

## 2. Core Subsystems

### 2.1 Event Ingestion & Normalization
* Receives raw alerts from EDR, SIEM, WAF, NIDS, and IAM event sources.
* Formats events into standardized Pydantic models containing `source_asset`, `event_type`, `severity` (1-10), `confidence` (0.0-1.0), and timestamp.

### 2.2 Dependency & Graph Analysis Engine (`DependencyEngine`)
* Models the datacenter as a directed graph $G = (V, E)$.
* Nodes $V$ represent hybrid workloads (Cloud VMs, Container pods, DB clusters, Domain Controllers, Bastion hosts).
* Directed Edges $E$ represent communications with attributes: `protocol` (HTTPS, JDBC, SSH, gRPC, LDAP), `port`, `bandwidth_cost`, and `trust_level`.
* Computes direct downstream dependencies, indirect reachable multi-hop paths, and propagation potentials.

### 2.3 Risk Assessment Engine (`RiskEngine`)
Evaluates composite risk score using a calibrated 6-factor model:
$$\text{Risk Score} = 0.30 \cdot \text{Severity} + 0.20 \cdot \text{Criticality} + 0.15 \cdot \text{Exposure} + 0.15 \cdot \text{DependencyRisk} + 0.10 \cdot \text{Confidence} + 0.10 \cdot \text{Propagation}$$
Classifies score into `LOW` (0-24), `MEDIUM` (25-49), `HIGH` (50-74), and `CRITICAL` (75-100).

### 2.4 Blast Radius Engine (`BlastRadiusEngine`)
* Traverses the dependency graph from Patient Zero.
* Identifies 1-hop direct assets, multi-hop extended assets, and downstream critical data vaults ($Criticality \ge 8$).
* Computes maximum propagation depth and exposed services count.

### 2.5 Adaptive Isolation Engine (`IsolationEngine`)
Generates 4 candidate strategies for comparison:
1. **Full Segment Isolation (`FULL_ISOLATION`)**: Quarantines entire network segment.
2. **Asset Quarantine (`ASSET_ISOLATION`)**: Shuts down only the patient zero host.
3. **Dependency-Aware Isolation (`DEPENDENCY_AWARE`)**: Isolates patient zero + severs high-risk lateral traversal vectors to critical assets.
4. **ABRIX Adaptive Minimum-Impact Containment (`MINIMAL_ISOLATION`)**: Computes optimal graph-cut on high-risk ingress/egress edges, containing the attack while preserving operational availability.

### 2.6 Impact Minimization Engine (`ImpactEngine`)
Computes containment utility:
$$\text{Utility} = \alpha \cdot \text{RiskReduction} - \beta \cdot \text{ServiceDisruption} + \gamma \cdot \text{CriticalPreservedBonus}$$
Benchmarks traditional coarse-grained response against ABRIX adaptive response.

### 2.7 Explainability Decision Engine (`ExplanationEngine`)
Generates clear, deterministic, numbered audit explanations justifying why a specific containment strategy was selected and quantifying the disruption avoided.

### 2.8 Safe Isolation Simulator
Enforces actions (`ISOLATE_ASSET`, `BLOCK_CONNECTION`, `RESTORE_WORKLOAD`) in simulated state without destructive operational side effects on real hardware.

---

## 3. Communication Interface
* **Backend:** Python FastAPI running on port 8000.
* **Frontend:** React + Vite console on port 5173 proxying `/api` requests.
* **Database:** Embedded SQLite (`sqlite:///./abrix.db`) with automatic table creation and hybrid datacenter seed data.

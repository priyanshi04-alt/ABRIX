# ABRIX: Adaptive Blast-Radius Isolation Framework for Minimum-Impact Attack Containment in Hybrid Datacenters

[![Python 3.12](https://img.shields.io/badge/Python-3.12-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)](https://fastapi.tiangolo.com)
[![NetworkX](https://img.shields.io/badge/NetworkX-3.2+-orange.svg)](https://networkx.org)
[![React 18](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev)
[![Vite 5](https://img.shields.io/badge/Vite-5-purple.svg)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8.svg)](https://tailwindcss.com)
[![Pytest](https://img.shields.io/badge/Tests-29%20Passed-brightgreen.svg)](https://docs.pytest.org)

---

## 1. Problem Statement & Motivation

Traditional cybersecurity incident response reacts to compromised workloads by enforcing coarse-grained quarantine — shutting down entire virtual machines, isolating complete subnets/VLANs, or severing all network interfaces of suspected hosts.

In modern hybrid cloud and enterprise datacenters with tightly coupled microservices, shutting down an intermediary service (e.g., an API Gateway or Identity Broker) causes catastrophic **collateral service disruption** ($> 75\%$ downtime), breaking upstream gateways, payment flows, customer portals, and database replication streams.

### The ABRIX Objective
> **Given a compromised asset in a hybrid datacenter, determine and enforce the smallest/lowest-impact isolation boundary that contains attack propagation while preserving maximum legitimate connectivity and operational availability.**

---

## 2. Key Innovations & Capabilities

* **Multi-Factor Risk Assessment Engine:** Transparent, weighted scoring model combining Threat Severity, Asset Criticality, Network Exposure, Downstream Dependency Risk, Detection Confidence, and Propagation Potential.
* **NetworkX Dependency & Blast Radius Analysis:** Dynamic graph traversal computing 1-hop direct assets, multi-hop reachable assets, critical data vault exposure, and lateral propagation paths.
* **Adaptive Graph-Cut Optimization:** Generates 4 candidate containment strategies (Full Segment Quarantine, Standalone Asset Sandbox, Dependency-Aware Path Defense, and ABRIX Adaptive Minimum-Impact Containment) to maximize containment utility while minimizing disruption cost.
* **Explainability Decision Engine:** Provides natural-language, numbered reasoning explaining the exact logic behind every isolation recommendation.
* **Safe Simulation Layer:** Safely simulates containment actions (`ISOLATE_ASSET`, `BLOCK_CONNECTION`, `RESTORE_WORKLOAD`) without damaging production infrastructure.
* **Immutable SOC Audit Trail:** Records all security events, decision states, previous/new states, and operator actions.

---

## 3. High-Level Architecture

```text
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

## 4. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Backend Framework** | Python 3.12, FastAPI | Asynchronous REST API server & lifecycle management |
| **Graph Analysis** | NetworkX 3.2+ | Directed datacenter topology, path finding, and reachability |
| **Data Validation** | Pydantic v2 | Strict request/response serialization & schema enforcement |
| **Persistence** | SQLAlchemy 2.0, SQLite | Embedded relational database with automatic seed data |
| **Test Suite** | Pytest, HTTPX | Automated unit and integration testing (29 tests) |
| **Frontend Framework** | React 18, Vite 5 | Real-time cybersecurity SOC console |
| **Styling & UI** | Tailwind CSS, Lucide Icons | Dark security-console aesthetic |

---

## 5. Hybrid Datacenter Topology

ABRIX simulates a comprehensive 12-workload hybrid datacenter environment:

* **Cloud DMZ Tier:** `cloud-web-01` (Cloud Ingress Web Gateway)
* **Cloud Application Tier:** `cloud-api-01` (Core API Gateway), `cloud-auth-01` (Identity & Token Broker), `cloud-etl-01` (Analytics Pipeline)
* **Cloud Database Tier:** `cloud-db-01` (Aurora PostgreSQL Primary - Criticality: 10), `cloud-storage-01` (S3 Data Lake Vault)
* **On-Premises Internal Tier:** `onprem-dc-01` (Active Directory Domain Controller - Criticality: 10), `onprem-auth-01` (SSO Bridge), `onprem-file-01` (Enterprise NAS Storage)
* **On-Premises Database Tier:** `onprem-db-01` (Core Financial Oracle DB - Criticality: 10)
* **On-Premises Management Tier:** `onprem-bastion-01` (Admin PAM Bastion Host), `onprem-monitoring-01` (Central SIEM Monitor)

---

## 6. Predefined Attack Scenarios

1. **Scenario 1: Compromised Cloud API Gateway (`SCENARIO-1`)**
   * Malware remote-shell detected on `cloud-api-01` attempting database exfiltration.
   * ABRIX Recommendation: Minimum-impact edge cut on direct JDBC vectors, mitigating 93.5% threat with only 12% disruption.
2. **Scenario 2: Credential Compromise & IAM Abuse (`SCENARIO-2`)**
   * Forged administrative tokens detected on `cloud-auth-01` pivoting across hybrid federation bridge.
   * ABRIX Recommendation: Dependency-aware isolation severing cloud-to-onprem bridge.
3. **Scenario 3: On-Premises Ransomware Lateral Movement (`SCENARIO-3`)**
   * Ransomware staging on `onprem-file-01` attempting Kerberos cracking against Domain Controller.
   * ABRIX Recommendation: Severs SMB and Kerberos vectors into Domain Controller.
4. **Scenario 4: Low-Confidence DMZ Network Anomaly (`SCENARIO-4`)**
   * Perimeter HTTP burst with low confidence (42%).
   * ABRIX Adaptive Defense: Avoids blanket outage; places host under telemetry observation.

---

## 7. How to Run the Project

### Prerequisites
* Python 3.10+ (Python 3.12 recommended)
* Node.js v18+ & npm

### Step 1: Start the Backend (Port 8000)
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Backend API will be live at `http://localhost:8000`  
Interactive Swagger API docs at `http://localhost:8000/docs`

### Step 2: Start the Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
Frontend console will be live at `http://localhost:5173`

---

## 8. Running Automated Tests

Run the full pytest suite from the root directory:
```bash
pytest backend/tests/test_abrix_core.py -v
```

All 29 tests verify:
* Multi-factor risk calculation and factor calibration
* NetworkX graph construction and multi-hop reachability
* Blast radius calculation and critical vault detection
* Multi-strategy generation and minimum-impact optimization
* Impact comparison and natural-language explainability
* REST API endpoints (`/api/health`, `/api/assets`, `/api/graph`, `/api/events`, `/api/risk`, `/api/blast-radius`, `/api/containment/analyze`, `/api/containment/simulate`, `/api/containment/approve`, `/api/containment/restore`, `/api/dashboard/summary`, `/api/audit`, `/api/scenarios/run`, `/api/demo/run`)

---

## 9. Demonstration Flow

1. Open `http://localhost:5173`.
2. Inspect the healthy 12-workload hybrid datacenter topology.
3. Click the prominent **"Run 1-Click Demo"** button in the header.
4. Observe the automated sequence:
   * Scenario 1 attack ingested (`cloud-api-01`).
   * Risk scored at 87/100 (CRITICAL).
   * Blast radius highlights reachable nodes and threatened Aurora DB vault.
   * Multi-strategy comparator ranks ABRIX Minimum-Impact as optimal.
   * Explainability panel outputs 6-point rationale for SOC audit.
   * Containment enforced: `cloud-api-01` isolated with severed database links while preserving healthy database uptime.
   * Side-by-side comparison displays +65% disruption avoided over traditional blanket quarantine.
   * Action recorded in immutable audit log.
5. Click **"Restore DC"** to reset back to healthy baseline at any time.

---

## 10. Documentation Index

* [`docs/architecture.md`](docs/architecture.md): Subsystems, data flows, and component responsibilities.
* [`docs/threat-model.md`](docs/threat-model.md): Attack propagation vectors, assumptions, and containment bounds.
* [`docs/algorithm.md`](docs/algorithm.md): Mathematical formulation, graph-cut objective function, and algorithm pseudocode.
* [`docs/api.md`](docs/api.md): Complete REST API endpoint reference and payloads.
* [`docs/demo-scenarios.md`](docs/demo-scenarios.md): Detailed walkthrough for all 4 benchmark scenarios.

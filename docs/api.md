# ABRIX REST API Documentation

Base URL: `http://localhost:8000/api`

---

## 1. System Health

### `GET /api/health`
Checks backend service health and runtime mode.
* **Response `200 OK`**:
```json
{
  "status": "HEALTHY",
  "framework": "ABRIX",
  "version": "1.0.0",
  "mode": "Simulated Hybrid Datacenter"
}
```

---

## 2. Assets & Topology

### `GET /api/assets`
Returns all 12 hybrid datacenter workloads (Cloud and On-Premises).

### `GET /api/assets/{asset_id}`
Returns details for a specific asset (`criticality`, `exposure_score`, `status`, `services`, `ip_address`).

### `POST /api/assets/reset`
Resets all datacenter workloads, dependencies, and active incidents to healthy baseline.

### `GET /api/graph`
Returns complete NetworkX datacenter topology graph including node attributes, network edges, and summary counters.

---

## 3. Security Events & Ingestion

### `POST /api/events`
Ingests a normalized security event and updates asset status.
* **Request Body**:
```json
{
  "source_asset": "cloud-api-01",
  "event_type": "malware_detection",
  "severity": 9.2,
  "confidence": 0.94,
  "source": "EDR_AGENT",
  "description": "Suspicious backdoor process spawned"
}
```

### `GET /api/events`
Retrieves recent normalized telemetry events.

---

## 4. Risk Assessment Engine

### `GET /api/risk/{asset_id}`
Computes multi-factor risk score and factor breakdown (Severity, Criticality, Exposure, Dependency Risk, Confidence, Propagation).
* **Response `200 OK`**:
```json
{
  "asset_id": "cloud-api-01",
  "risk_score": 87.2,
  "risk_level": "CRITICAL",
  "factors": {
    "severity": 90.0,
    "criticality": 80.0,
    "exposure": 65.0,
    "dependency_risk": 88.0,
    "confidence": 92.0,
    "propagation": 85.0
  }
}
```

---

## 5. Blast Radius Engine

### `GET /api/blast-radius/{asset_id}?depth=3`
Traverses the dependency graph and returns downstream reachable assets, critical vaults threatened, and propagation paths.

---

## 6. Containment Engine

### `POST /api/containment/analyze`
Core optimization endpoint: evaluates all 4 containment strategies, computes utility scores, benchmarks before/after disruption, and generates explainability reasoning.

### `POST /api/containment/simulate`
Simulates containment boundary enforcement (quarantines workloads and marks edges as severed in simulated state).

### `POST /api/containment/approve`
Approves and locks containment policy for an incident.

### `POST /api/containment/restore`
Restores isolated workloads and re-establishes severed network dependencies.

---

## 7. Dashboard & Demo

### `GET /api/dashboard/summary`
Returns high-level SOC KPI metrics (Active Incidents, Critical Assets, Assets at Risk, Containment Actions, Risk Reduced, Service Impact).

### `GET /api/audit`
Returns immutable audit trail of all containment and restoration actions.

### `GET /api/scenarios`
Returns the 4 predefined attack demonstration scenarios.

### `POST /api/scenarios/run`
Triggers a specific predefined scenario by ID.

### `POST /api/demo/run`
Executes 1-Click end-to-end demo flow.

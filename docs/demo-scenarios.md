# ABRIX Demo Scenarios Walkthrough

ABRIX includes 4 realistic, pre-configured attack scenarios to demonstrate the differences between traditional blanket quarantine and adaptive minimum-impact containment.

---

## Scenario 1: Compromised Cloud API Gateway (`SCENARIO-1`)
* **Patient Zero:** `cloud-api-01`
* **Threat Type:** `malware_detection` (Severity: 9.0, Confidence: 0.92)
* **Attack Behavior:** Attacker breaches Cloud Core API Gateway via remote code execution. Threat agent attempts database exfiltration towards `cloud-db-01` (Aurora PostgreSQL).
* **Blast Radius:** Reachable downstream assets include `cloud-db-01`, `cloud-auth-01`, and `cloud-storage-01` (Criticality 10.0 and 9.0).
* **Traditional Response:** Full Application Segment isolation -> 4 workloads killed, causing 78% business outage.
* **ABRIX Adaptive Recommendation:** Pinpoint cut on high-risk `JDBC:5432` and untrusted ingress vectors, reducing threat by 93.5% while preserving 88% system uptime and sibling authentication flows.

---

## Scenario 2: Credential Compromise & IAM Abuse (`SCENARIO-2`)
* **Patient Zero:** `cloud-auth-01`
* **Threat Type:** `credential_compromise` (Severity: 8.5, Confidence: 0.88)
* **Attack Behavior:** Stolen administrator JWT used to mint high-privilege tokens attempting pivot across the TLS hybrid federation bridge into On-Premises SSO (`onprem-auth-01`).
* **Blast Radius:** Threatens downstream Active Directory (`onprem-dc-01`) and financial databases.
* **ABRIX Adaptive Recommendation:** Dependency-Aware Isolation -> Quarantines cloud token issuer and severs the hybrid bridge link, containing the breach from contaminating the on-premises datacenter.

---

## Scenario 3: Ransomware Lateral Movement in On-Premise (`SCENARIO-3`)
* **Patient Zero:** `onprem-file-01` (Enterprise NAS File Server)
* **Threat Type:** `lateral_movement` (Severity: 8.0, Confidence: 0.85)
* **Attack Behavior:** Ransomware staging on storage share sweeps SMB ports and attempts Kerberos ticket cracking against the Domain Controller.
* **Blast Radius:** Threatens core Active Directory (`onprem-dc-01`) and financial ledger database (`onprem-db-01`).
* **ABRIX Adaptive Recommendation:** Dependency-Aware Isolation -> Severs Kerberos and JDBC communication from the storage node into the DC and database, defending the identity and financial core.

---

## Scenario 4: Low-Confidence DMZ Network Anomaly (`SCENARIO-4`)
* **Patient Zero:** `cloud-web-01` (Cloud Ingress Web Gateway)
* **Threat Type:** `network_anomaly` (Severity: 4.5, Confidence: 0.42)
* **Attack Behavior:** Sudden spike in HTTP 404/403 requests at perimeter DMZ. Threat confidence is low (42%).
* **Traditional Failure:** Blanket quarantine isolates the main customer portal, inflicting self-induced downtime.
* **ABRIX Adaptive Recommendation:** Minimum-Impact Isolation / Rate Limiting -> Avoids blanket isolation; maintains healthy web traffic while placing asset under heightened SOC telemetry monitoring.

---

## 1-Click Automated Demo

Clicking the **"Run 1-Click Demo"** button on the dashboard executes the complete automated demo lifecycle:
1. Resets datacenter topology to clean healthy baseline.
2. Ingests Scenario 1 malware event on `cloud-api-01`.
3. Runs risk engine and blast radius graph traversal.
4. Generates all 4 containment strategies.
5. Selects and enforces the ABRIX Minimum-Impact strategy in simulation.
6. Updates interactive graph (showing isolated API gateway and severed database vectors while preserving database availability).
7. Displays before/after disruption comparison metrics and explainability reasoning.
8. Records immutable audit entry in the SOC compliance log.

# ABRIX Threat Model Specification

## 1. Threat Environment & Assumptions

ABRIX operates in modern enterprise hybrid datacenters characterized by:
* **Heterogeneous Assets:** Kubernetes pods, Linux/Windows virtual machines, managed relational database clusters, S3 object storage, on-premise Domain Controllers (Active Directory), and PAM bastion hosts.
* **Complex Interdependencies:** High volume of microservice mesh RPCs, database connection pooling (JDBC/TLS), authentication federation bridges, and administrative SSH/RDP tunnels.
* **Adversary Capabilities:** Attackers who breach perimeter DMZ nodes (e.g. via Remote Code Execution, software vulnerabilities, or credential stuffing) and seek to move laterally towards high-value data repositories.

---

## 2. Attack Vectors & Threat Scenarios

### Vector 1: Cloud Ingress Remote Code Execution & DB Exfiltration
* **Patient Zero:** `cloud-api-01` (Cloud Core API Gateway)
* **Exploit:** Web vulnerability / unauthenticated remote shell injection.
* **Threat Objective:** Harvest database credentials from environment variables and execute SQL queries directly against `cloud-db-01` (Aurora PostgreSQL).
* **ABRIX Defense:** Detects high-severity malware alert (Risk: 87/100). Surgically severs the direct `JDBC:5432` link to `cloud-db-01` and public ingress, preventing exfiltration while allowing internal authentication health checks to continue.

### Vector 2: IAM Key / Token Hijacking across Hybrid Bridge
* **Patient Zero:** `cloud-auth-01` (Cloud Identity Broker)
* **Exploit:** Compromised administrator signing certificate / token forgery.
* **Threat Objective:** Pivot from Cloud Application tier across the TLS hybrid identity federation bridge to compromise `onprem-auth-01` and Active Directory.
* **ABRIX Defense:** Detects credential abuse. Isolates identity token generation and severs the hybrid bridge link to `onprem-auth-01`, quarantining the cloud blast radius from penetrating the on-premises internal network.

### Vector 3: On-Premise Ransomware Lateral Movement
* **Patient Zero:** `onprem-file-01` (Enterprise NAS File Server)
* **Exploit:** SMB exploit / staging malware.
* **Threat Objective:** Enumerate and encrypt network shares, then execute Kerberos ticket cracking against `onprem-dc-01` (Active Directory Domain Controller).
* **ABRIX Defense:** Identifies lateral movement sweep. Immediately severs `Kerberos:88` and `JDBC:1521` vectors into `onprem-dc-01` and `onprem-db-01`, isolating the NAS share while maintaining monitoring telemetry.

### Vector 4: Low-Confidence DMZ Network Anomaly
* **Patient Zero:** `cloud-web-01` (Cloud Ingress Web Gateway)
* **Exploit:** High rate of 404/403 HTTP probes with low confidence (0.42).
* **Traditional Failure:** Blanket quarantine would cause an 85% public service outage for a false alarm or benign port scan.
* **ABRIX Adaptive Defense:** Evaluates low confidence and moderate severity. Avoids taking down the entire web cluster; recommends selective rate-limiting and active telemetry observation.

---

## 3. Threat Containment Bounds

| Metric | Traditional Quarantine | ABRIX Adaptive Containment |
| :--- | :--- | :--- |
| **Response Granularity** | Subnet / Full Host Sever | Per-Edge / Flow Graph-Cut |
| **Disruption Ratio** | $70\% - 95\%$ | $10\% - 18\%$ |
| **Critical Vault Protection** | High (at extreme business cost) | High (98% critical service availability) |
| **Containment Speed** | Manual SOC approval required | Sub-millisecond graph optimization |

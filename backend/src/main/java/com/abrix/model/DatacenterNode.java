package com.abrix.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "datacenter_nodes")
public class DatacenterNode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "node_key", unique = true, nullable = false, length = 64)
    private String nodeKey;

    @Column(nullable = false, length = 128)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "node_type", nullable = false, length = 64)
    private NodeType nodeType;

    @Column(name = "zone_key", length = 64)
    private String zoneKey;

    @Column(name = "ip_address", nullable = false, length = 45)
    private String ipAddress;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private NodeStatus status = NodeStatus.ACTIVE;

    @Column(name = "criticality_score", nullable = false)
    private double criticalityScore = 0.5; // 0.0 to 1.0 (Business impact)

    @Column(name = "vulnerability_score", nullable = false)
    private double vulnerabilityScore = 0.1; // 0.0 to 1.0 (CVSS)

    @Column(name = "is_compromised", nullable = false)
    private boolean isCompromised = false;

    @Column(name = "is_isolated", nullable = false)
    private boolean isIsolated = false;

    @Column(name = "operating_system", length = 64)
    private String operatingSystem;

    @Column(columnDefinition = "TEXT")
    private String metadata;

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at")
    private Instant updatedAt = Instant.now();

    public DatacenterNode() {}

    public DatacenterNode(String nodeKey, String name, NodeType nodeType, String zoneKey, String ipAddress,
                          double criticalityScore, double vulnerabilityScore, String operatingSystem, String metadata) {
        this.nodeKey = nodeKey;
        this.name = name;
        this.nodeType = nodeType;
        this.zoneKey = zoneKey;
        this.ipAddress = ipAddress;
        this.criticalityScore = criticalityScore;
        this.vulnerabilityScore = vulnerabilityScore;
        this.operatingSystem = operatingSystem;
        this.metadata = metadata;
        this.status = NodeStatus.ACTIVE;
        this.isCompromised = false;
        this.isIsolated = false;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNodeKey() { return nodeKey; }
    public void setNodeKey(String nodeKey) { this.nodeKey = nodeKey; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public NodeType getNodeType() { return nodeType; }
    public void setNodeType(NodeType nodeType) { this.nodeType = nodeType; }

    public String getZoneKey() { return zoneKey; }
    public void setZoneKey(String zoneKey) { this.zoneKey = zoneKey; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public NodeStatus getStatus() { return status; }
    public void setStatus(NodeStatus status) { this.status = status; }

    public double getCriticalityScore() { return criticalityScore; }
    public void setCriticalityScore(double criticalityScore) { this.criticalityScore = criticalityScore; }

    public double getVulnerabilityScore() { return vulnerabilityScore; }
    public void setVulnerabilityScore(double vulnerabilityScore) { this.vulnerabilityScore = vulnerabilityScore; }

    public boolean isCompromised() { return isCompromised; }
    public void setCompromised(boolean compromised) { isCompromised = compromised; }

    public boolean isIsolated() { return isIsolated; }
    public void setIsIsolated(boolean isolated) { isIsolated = isolated; }

    public String getOperatingSystem() { return operatingSystem; }
    public void setOperatingSystem(String operatingSystem) { this.operatingSystem = operatingSystem; }

    public String getMetadata() { return metadata; }
    public void setMetadata(String metadata) { this.metadata = metadata; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

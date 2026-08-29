package com.abrix.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "network_edges")
public class NetworkEdge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "edge_key", unique = true, nullable = false, length = 128)
    private String edgeKey;

    @Column(name = "source_node_key", nullable = false, length = 64)
    private String sourceNodeKey;

    @Column(name = "target_node_key", nullable = false, length = 64)
    private String targetNodeKey;

    @Column(nullable = false, length = 32)
    private String protocol = "TCP";

    @Column(nullable = false)
    private int port = 443;

    @Column(name = "bandwidth_cost", nullable = false)
    private double bandwidthCost = 1.0; // Traffic importance / weight

    @Column(name = "trust_level", nullable = false)
    private double trustLevel = 0.5; // 0.0 (untrusted) to 1.0 (internal mTLS)

    @Column(name = "access_type", nullable = false, length = 64)
    private String accessType = "DIRECT"; // DIRECT, REVERSE_PROXY, REPLICATION, ADMIN

    @Column(name = "is_severed", nullable = false)
    private boolean isSevered = false;

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();

    public NetworkEdge() {}

    public NetworkEdge(String edgeKey, String sourceNodeKey, String targetNodeKey, String protocol, int port,
                       double bandwidthCost, double trustLevel, String accessType) {
        this.edgeKey = edgeKey;
        this.sourceNodeKey = sourceNodeKey;
        this.targetNodeKey = targetNodeKey;
        this.protocol = protocol;
        this.port = port;
        this.bandwidthCost = bandwidthCost;
        this.trustLevel = trustLevel;
        this.accessType = accessType;
        this.isSevered = false;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEdgeKey() { return edgeKey; }
    public void setEdgeKey(String edgeKey) { this.edgeKey = edgeKey; }

    public String getSourceNodeKey() { return sourceNodeKey; }
    public void setSourceNodeKey(String sourceNodeKey) { this.sourceNodeKey = sourceNodeKey; }

    public String getTargetNodeKey() { return targetNodeKey; }
    public void setTargetNodeKey(String targetNodeKey) { this.targetNodeKey = targetNodeKey; }

    public String getProtocol() { return protocol; }
    public void setProtocol(String protocol) { this.protocol = protocol; }

    public int getPort() { return port; }
    public void setPort(int port) { this.port = port; }

    public double getBandwidthCost() { return bandwidthCost; }
    public void setBandwidthCost(double bandwidthCost) { this.bandwidthCost = bandwidthCost; }

    public double getTrustLevel() { return trustLevel; }
    public void setTrustLevel(double trustLevel) { this.trustLevel = trustLevel; }

    public String getAccessType() { return accessType; }
    public void setAccessType(String accessType) { this.accessType = accessType; }

    public boolean isSevered() { return isSevered; }
    public void setSevered(boolean severed) { isSevered = severed; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

package com.abrix.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "containment_events")
public class ContainmentEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_timestamp", nullable = false)
    private Instant eventTimestamp = Instant.now();

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 64)
    private EventType eventType;

    @Column(name = "affected_node_key", length = 64)
    private String affectedNodeKey;

    @Column(name = "affected_edge_key", length = 128)
    private String affectedEdgeKey;

    @Column(columnDefinition = "TEXT")
    private String details;

    @Column(nullable = false, length = 32)
    private String severity = "INFO"; // INFO, WARN, CRITICAL

    public ContainmentEvent() {}

    public ContainmentEvent(EventType eventType, String affectedNodeKey, String affectedEdgeKey, String details, String severity) {
        this.eventTimestamp = Instant.now();
        this.eventType = eventType;
        this.affectedNodeKey = affectedNodeKey;
        this.affectedEdgeKey = affectedEdgeKey;
        this.details = details;
        this.severity = severity;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Instant getEventTimestamp() { return eventTimestamp; }
    public void setEventTimestamp(Instant eventTimestamp) { this.eventTimestamp = eventTimestamp; }

    public EventType getEventType() { return eventType; }
    public void setEventType(EventType eventType) { this.eventType = eventType; }

    public String getAffectedNodeKey() { return affectedNodeKey; }
    public void setAffectedNodeKey(String affectedNodeKey) { this.affectedNodeKey = affectedNodeKey; }

    public String getAffectedEdgeKey() { return affectedEdgeKey; }
    public void setAffectedEdgeKey(String affectedEdgeKey) { this.affectedEdgeKey = affectedEdgeKey; }

    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
}

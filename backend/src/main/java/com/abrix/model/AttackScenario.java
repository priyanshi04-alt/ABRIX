package com.abrix.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "attack_scenarios")
public class AttackScenario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "scenario_key", unique = true, nullable = false, length = 64)
    private String scenarioKey;

    @Column(nullable = false, length = 128)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "entry_point_node_key", nullable = false, length = 64)
    private String entryPointNodeKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "attack_type", nullable = false, length = 64)
    private AttackType attackType = AttackType.LATERAL_MOVEMENT;

    @Column(name = "propagation_ttl", nullable = false)
    private int propagationTtl = 3;

    @Column(nullable = false, length = 32)
    private String status = "PENDING"; // PENDING, ACTIVE, CONTAINED, SIMULATED

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();

    public AttackScenario() {}

    public AttackScenario(String scenarioKey, String name, String description, String entryPointNodeKey,
                          AttackType attackType, int propagationTtl) {
        this.scenarioKey = scenarioKey;
        this.name = name;
        this.description = description;
        this.entryPointNodeKey = entryPointNodeKey;
        this.attackType = attackType;
        this.propagationTtl = propagationTtl;
        this.status = "PENDING";
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getScenarioKey() { return scenarioKey; }
    public void setScenarioKey(String scenarioKey) { this.scenarioKey = scenarioKey; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getEntryPointNodeKey() { return entryPointNodeKey; }
    public void setEntryPointNodeKey(String entryPointNodeKey) { this.entryPointNodeKey = entryPointNodeKey; }

    public AttackType getAttackType() { return attackType; }
    public void setAttackType(AttackType attackType) { this.attackType = attackType; }

    public int getPropagationTtl() { return propagationTtl; }
    public void setPropagationTtl(int propagationTtl) { this.propagationTtl = propagationTtl; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

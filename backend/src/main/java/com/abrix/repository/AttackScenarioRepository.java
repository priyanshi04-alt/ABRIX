package com.abrix.repository;

import com.abrix.model.AttackScenario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface AttackScenarioRepository extends JpaRepository<AttackScenario, Long> {
    Optional<AttackScenario> findByScenarioKey(String scenarioKey);
}

package com.abrix.repository;

import com.abrix.model.IsolationDecision;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface IsolationDecisionRepository extends JpaRepository<IsolationDecision, Long> {
    Optional<IsolationDecision> findByDecisionKey(String decisionKey);
    List<IsolationDecision> findByScenarioKey(String scenarioKey);
    List<IsolationDecision> findTop10ByOrderByCreatedAtDesc();
}

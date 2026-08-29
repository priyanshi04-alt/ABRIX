package com.abrix.repository;

import com.abrix.model.NetworkEdge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface NetworkEdgeRepository extends JpaRepository<NetworkEdge, Long> {
    Optional<NetworkEdge> findByEdgeKey(String edgeKey);
    List<NetworkEdge> findBySourceNodeKey(String sourceNodeKey);
    List<NetworkEdge> findByTargetNodeKey(String targetNodeKey);
    List<NetworkEdge> findBySourceNodeKeyOrTargetNodeKey(String sourceNodeKey, String targetNodeKey);
    List<NetworkEdge> findByIsSeveredFalse();
}

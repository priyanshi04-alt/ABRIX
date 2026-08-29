package com.abrix.repository;

import com.abrix.model.DatacenterNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DatacenterNodeRepository extends JpaRepository<DatacenterNode, Long> {
    Optional<DatacenterNode> findByNodeKey(String nodeKey);
    List<DatacenterNode> findByZoneKey(String zoneKey);
    List<DatacenterNode> findByIsCompromisedTrue();
    List<DatacenterNode> findByIsIsolatedTrue();
}

package com.abrix.repository;

import com.abrix.model.ContainmentEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ContainmentEventRepository extends JpaRepository<ContainmentEvent, Long> {
    List<ContainmentEvent> findTop50ByOrderByEventTimestampDesc();
}

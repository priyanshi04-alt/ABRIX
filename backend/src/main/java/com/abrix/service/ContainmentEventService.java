package com.abrix.service;

import com.abrix.model.ContainmentEvent;
import com.abrix.model.EventType;
import com.abrix.repository.ContainmentEventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ContainmentEventService {

    private final ContainmentEventRepository eventRepository;

    public ContainmentEventService(ContainmentEventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Transactional
    public ContainmentEvent recordEvent(EventType eventType, String affectedNodeKey, String affectedEdgeKey, String details, String severity) {
        ContainmentEvent event = new ContainmentEvent(eventType, affectedNodeKey, affectedEdgeKey, details, severity);
        return eventRepository.save(event);
    }

    public List<ContainmentEvent> getRecentEvents() {
        return eventRepository.findTop50ByOrderByEventTimestampDesc();
    }
}

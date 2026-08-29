package com.abrix.controller;

import com.abrix.model.ContainmentEvent;
import com.abrix.service.ContainmentEventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/events")
@CrossOrigin(origins = "*")
public class ContainmentEventController {

    private final ContainmentEventService eventService;

    public ContainmentEventController(ContainmentEventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public ResponseEntity<List<ContainmentEvent>> getRecentEvents() {
        return ResponseEntity.ok(eventService.getRecentEvents());
    }
}

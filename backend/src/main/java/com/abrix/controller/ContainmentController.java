package com.abrix.controller;

import com.abrix.dto.ContainmentEvaluationRequestDTO;
import com.abrix.dto.ContainmentEvaluationResponseDTO;
import com.abrix.dto.ContainmentExecutionRequestDTO;
import com.abrix.dto.ContainmentStrategyComparisonDTO;
import com.abrix.model.IsolationDecision;
import com.abrix.service.ContainmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/containment")
@CrossOrigin(origins = "*")
public class ContainmentController {

    private final ContainmentService containmentService;

    public ContainmentController(ContainmentService containmentService) {
        this.containmentService = containmentService;
    }

    @PostMapping("/evaluate")
    public ResponseEntity<ContainmentEvaluationResponseDTO> evaluateContainment(
            @RequestBody @Valid ContainmentEvaluationRequestDTO request) {
        return ResponseEntity.ok(containmentService.evaluateContainment(request));
    }

    @GetMapping("/compare")
    public ResponseEntity<ContainmentStrategyComparisonDTO> compareStrategies(
            @RequestParam String entryPointNodeKey,
            @RequestParam(defaultValue = "3") int ttl) {
        return ResponseEntity.ok(containmentService.compareStrategies(entryPointNodeKey, ttl));
    }

    @PostMapping("/execute")
    public ResponseEntity<IsolationDecision> executeContainment(
            @RequestBody @Valid ContainmentExecutionRequestDTO request) {
        return ResponseEntity.ok(containmentService.executeContainment(request));
    }

    @GetMapping("/decisions")
    public ResponseEntity<List<IsolationDecision>> getRecentDecisions() {
        return ResponseEntity.ok(containmentService.getRecentDecisions());
    }
}

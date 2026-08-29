package com.abrix.controller;

import com.abrix.dto.AttackSimulationRequestDTO;
import com.abrix.dto.BlastRadiusResultDTO;
import com.abrix.model.AttackScenario;
import com.abrix.service.AttackSimulationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/scenarios")
@CrossOrigin(origins = "*")
public class AttackScenarioController {

    private final AttackSimulationService simulationService;

    public AttackScenarioController(AttackSimulationService simulationService) {
        this.simulationService = simulationService;
    }

    @GetMapping
    public ResponseEntity<List<AttackScenario>> listScenarios() {
        return ResponseEntity.ok(simulationService.getAllScenarios());
    }

    @GetMapping("/{scenarioKey}")
    public ResponseEntity<AttackScenario> getScenario(@PathVariable String scenarioKey) {
        return simulationService.getScenarioByKey(scenarioKey)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<AttackScenario> createScenario(@RequestBody @Valid AttackSimulationRequestDTO request) {
        return ResponseEntity.ok(simulationService.createScenario(request));
    }

    @PostMapping("/simulate")
    public ResponseEntity<BlastRadiusResultDTO> simulateAttack(@RequestBody @Valid AttackSimulationRequestDTO request) {
        return ResponseEntity.ok(simulationService.simulateAttack(request));
    }

    @GetMapping("/blast-radius")
    public ResponseEntity<BlastRadiusResultDTO> queryBlastRadius(
            @RequestParam String entryPointNodeKey,
            @RequestParam(defaultValue = "3") int ttl) {
        return ResponseEntity.ok(simulationService.calculateBlastRadius(entryPointNodeKey, ttl));
    }
}

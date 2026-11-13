package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.EvaluationDto;
import com.sarasavi.connect.dto.EvaluationRequest;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.service.AuthService;
import com.sarasavi.connect.service.EvaluationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/evaluations")
public class EvaluationController {

    private final EvaluationService evaluationService;
    private final AuthService authService;

    public EvaluationController(EvaluationService evaluationService, AuthService authService) {
        this.evaluationService = evaluationService;
        this.authService = authService;
    }

    @PostMapping("/placement/{placementId}")
    public ResponseEntity<EvaluationDto> submitEvaluation(
            @PathVariable Long placementId,
            @Valid @RequestBody EvaluationRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(evaluationService.submitEvaluation(placementId, request, user));
    }

    @GetMapping("/placement/{placementId}")
    public ResponseEntity<EvaluationDto> getEvaluation(@PathVariable Long placementId) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(evaluationService.getEvaluationByPlacement(placementId, user));
    }
}

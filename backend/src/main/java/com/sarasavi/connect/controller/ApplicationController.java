package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.ApplicationCreateRequest;
import com.sarasavi.connect.dto.ApplicationDecisionRequest;
import com.sarasavi.connect.dto.ApplicationDto;
import com.sarasavi.connect.dto.ApplicationStatusHistoryDto;
import com.sarasavi.connect.model.ApplicationStatus;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.service.ApplicationService;
import com.sarasavi.connect.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final AuthService authService;

    public ApplicationController(ApplicationService applicationService, AuthService authService) {
        this.applicationService = applicationService;
        this.authService = authService;
    }

    @PostMapping
    public ResponseEntity<ApplicationDto> apply(@Valid @RequestBody ApplicationCreateRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(applicationService.applyForInternship(request, user));
    }

    @GetMapping
    public ResponseEntity<Page<ApplicationDto>> getApplications(
            @RequestParam(required = false) Long studentId,
            @RequestParam(required = false) Long companyId,
            @RequestParam(required = false) Long internshipId,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(applicationService.getApplications(studentId, companyId, internshipId, status, user, page, size));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<ApplicationStatusHistoryDto>> getHistory(@PathVariable Long id) {
        return ResponseEntity.ok(applicationService.getApplicationHistory(id));
    }

    @PatchMapping("/{id}/decision")
    public ResponseEntity<ApplicationDto> updateDecision(
            @PathVariable Long id,
            @Valid @RequestBody ApplicationDecisionRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(applicationService.updateApplicationDecision(id, request, user));
    }

    @PostMapping("/{id}/accept")
    public ResponseEntity<ApplicationDto> acceptOffer(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(applicationService.acceptOffer(id, user));
    }

    @PostMapping("/{id}/withdraw")
    public ResponseEntity<ApplicationDto> withdraw(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        User user = authService.getCurrentAuthenticatedUser();
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(applicationService.withdrawApplication(id, reason, user));
    }
}

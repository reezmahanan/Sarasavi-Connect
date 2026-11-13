package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.InternshipCreateRequest;
import com.sarasavi.connect.dto.InternshipDto;
import com.sarasavi.connect.model.InternshipStatus;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.model.WorkArrangement;
import com.sarasavi.connect.service.AuthService;
import com.sarasavi.connect.service.InternshipService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/internships")
public class InternshipController {

    private final InternshipService internshipService;
    private final AuthService authService;

    public InternshipController(InternshipService internshipService, AuthService authService) {
        this.internshipService = internshipService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<Page<InternshipDto>> searchInternships(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) WorkArrangement arrangement,
            @RequestParam(required = false) InternshipStatus status,
            @RequestParam(required = false) Long companyId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(internshipService.searchInternships(query, arrangement, status, companyId, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InternshipDto> getInternship(@PathVariable Long id) {
        return ResponseEntity.ok(internshipService.getInternshipById(id));
    }

    @PostMapping
    public ResponseEntity<InternshipDto> createInternship(@Valid @RequestBody InternshipCreateRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(internshipService.createInternship(request, user));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<InternshipDto> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User user = authService.getCurrentAuthenticatedUser();
        InternshipStatus status = InternshipStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(internshipService.updateStatus(id, status, user));
    }
}

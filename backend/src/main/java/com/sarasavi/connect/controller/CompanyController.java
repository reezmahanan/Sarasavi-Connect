package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.CompanyCreateRequest;
import com.sarasavi.connect.dto.CompanyDto;
import com.sarasavi.connect.model.RecognitionStatus;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.service.AuthService;
import com.sarasavi.connect.service.CompanyService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService companyService;
    private final AuthService authService;

    public CompanyController(CompanyService companyService, AuthService authService) {
        this.companyService = companyService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<Page<CompanyDto>> searchCompanies(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) RecognitionStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(companyService.searchCompanies(query, district, status, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompanyDto> getCompany(@PathVariable Long id) {
        return ResponseEntity.ok(companyService.getCompanyById(id));
    }

    @PostMapping
    public ResponseEntity<CompanyDto> createCompany(@Valid @RequestBody CompanyCreateRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(companyService.createCompany(request, user));
    }

    @PatchMapping("/{id}/recognition")
    public ResponseEntity<CompanyDto> updateRecognition(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        User user = authService.getCurrentAuthenticatedUser();
        RecognitionStatus status = RecognitionStatus.valueOf(body.get("status"));
        String notes = body.get("notes");
        return ResponseEntity.ok(companyService.updateRecognition(id, status, notes, user));
    }
}

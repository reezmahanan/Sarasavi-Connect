package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.PlacementApprovalRequest;
import com.sarasavi.connect.dto.PlacementDto;
import com.sarasavi.connect.model.Evaluation;
import com.sarasavi.connect.model.Placement;
import com.sarasavi.connect.model.PlacementStatus;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.repository.EvaluationRepository;
import com.sarasavi.connect.repository.PlacementRepository;
import com.sarasavi.connect.service.AuthService;
import com.sarasavi.connect.service.PdfReportService;
import com.sarasavi.connect.service.PlacementService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/placements")
public class PlacementController {

    private final PlacementService placementService;
    private final AuthService authService;
    private final PlacementRepository placementRepository;
    private final EvaluationRepository evaluationRepository;
    private final PdfReportService pdfReportService;

    public PlacementController(
            PlacementService placementService,
            AuthService authService,
            PlacementRepository placementRepository,
            EvaluationRepository evaluationRepository,
            PdfReportService pdfReportService) {
        this.placementService = placementService;
        this.authService = authService;
        this.placementRepository = placementRepository;
        this.evaluationRepository = evaluationRepository;
        this.pdfReportService = pdfReportService;
    }

    @GetMapping
    public ResponseEntity<Page<PlacementDto>> getPlacements(
            @RequestParam(required = false) PlacementStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(placementService.getPlacements(status, user, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlacementDto> getPlacement(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(placementService.getPlacementById(id, user));
    }

    @GetMapping("/my-active")
    public ResponseEntity<PlacementDto> getMyActivePlacement() {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(placementService.getStudentActivePlacement(user.getId()));
    }

    @PatchMapping("/{id}/approval")
    public ResponseEntity<PlacementDto> approveOrRejectPlacement(
            @PathVariable Long id,
            @Valid @RequestBody PlacementApprovalRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(placementService.approveOrRejectPlacement(id, request, user));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<PlacementDto> markComplete(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(placementService.markComplete(id, user));
    }

    @GetMapping("/{id}/summary-pdf")
    public ResponseEntity<byte[]> downloadSummaryPdf(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        Placement placement = placementRepository.findById(id).orElseThrow();
        Evaluation eval = evaluationRepository.findByPlacementId(id).orElse(null);

        byte[] pdfBytes = pdfReportService.generatePlacementSummaryPdf(placement, eval);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"Training_Summary_Record_" + placement.getId() + ".pdf\"")
                .body(pdfBytes);
    }
}

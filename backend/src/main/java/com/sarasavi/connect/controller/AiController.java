package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.AiCvMatchRequest;
import com.sarasavi.connect.dto.AiCvMatchResultDto;
import com.sarasavi.connect.dto.AiDiaryDraftRequest;
import com.sarasavi.connect.dto.AiDiaryDraftResultDto;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.service.AiService;
import com.sarasavi.connect.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;
    private final AuthService authService;

    public AiController(AiService aiService, AuthService authService) {
        this.aiService = aiService;
        this.authService = authService;
    }

    @PostMapping("/preview-redacted-cv")
    public ResponseEntity<Map<String, String>> previewRedactedCv(@RequestBody Map<String, Long> body) {
        User user = authService.getCurrentAuthenticatedUser();
        Long documentId = body.get("cvDocumentId");
        String sanitizedText = aiService.previewRedactedCv(documentId, user);
        return ResponseEntity.ok(Map.of(
                "sanitizedPreview", sanitizedText,
                "notice", "This redacted text strips all emails, phone numbers, NIC numbers, and addresses. Only technical competencies and experience are provided to the model."
        ));
    }

    @PostMapping("/cv-match")
    public ResponseEntity<AiCvMatchResultDto> analyzeCvMatch(@Valid @RequestBody AiCvMatchRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(aiService.analyzeCvMatch(request, user));
    }

    @PostMapping("/diary-draft")
    public ResponseEntity<AiDiaryDraftResultDto> draftDiary(@Valid @RequestBody AiDiaryDraftRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(aiService.draftWeeklyDiary(request, user));
    }

    @GetMapping("/history")
    public ResponseEntity<List<AiCvMatchResultDto>> getAnalysisHistory() {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(aiService.getStudentAnalysisHistory(user));
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<Map<String, String>> deleteAnalysis(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        aiService.deleteAnalysis(id, user);
        return ResponseEntity.ok(Map.of("message", "AI analysis record deleted successfully"));
    }

    @DeleteMapping("/history")
    public ResponseEntity<Map<String, String>> clearAllAnalyses() {
        User user = authService.getCurrentAuthenticatedUser();
        aiService.clearAllAnalyses(user);
        return ResponseEntity.ok(Map.of("message", "All saved AI analyses deleted successfully"));
    }
}

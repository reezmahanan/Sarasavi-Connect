package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.DiaryDto;
import com.sarasavi.connect.dto.DiaryEntryRequest;
import com.sarasavi.connect.dto.DiaryReviewRequest;
import com.sarasavi.connect.model.DiaryStatus;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.service.AuthService;
import com.sarasavi.connect.service.TrainingDiaryService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/diaries")
public class TrainingDiaryController {

    private final TrainingDiaryService diaryService;
    private final AuthService authService;

    public TrainingDiaryController(TrainingDiaryService diaryService, AuthService authService) {
        this.diaryService = diaryService;
        this.authService = authService;
    }

    @GetMapping("/placement/{placementId}")
    public ResponseEntity<List<DiaryDto>> getDiariesForPlacement(@PathVariable Long placementId) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(diaryService.getDiariesForPlacement(placementId, user));
    }

    @PostMapping("/placement/{placementId}")
    public ResponseEntity<DiaryDto> saveDiary(
            @PathVariable Long placementId,
            @Valid @RequestBody DiaryEntryRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(diaryService.saveOrUpdateDiary(placementId, request, user));
    }

    @PatchMapping("/{diaryId}/review")
    public ResponseEntity<DiaryDto> reviewDiary(
            @PathVariable Long diaryId,
            @Valid @RequestBody DiaryReviewRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(diaryService.reviewDiary(diaryId, request, user));
    }

    @GetMapping
    public ResponseEntity<Page<DiaryDto>> filterDiaries(
            @RequestParam(required = false) Long placementId,
            @RequestParam(required = false) DiaryStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(diaryService.filterDiaries(placementId, status, user, page, size));
    }
}

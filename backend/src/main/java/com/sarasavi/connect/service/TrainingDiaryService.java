package com.sarasavi.connect.service;

import com.sarasavi.connect.dto.DiaryDto;
import com.sarasavi.connect.dto.DiaryEntryRequest;
import com.sarasavi.connect.dto.DiaryReviewDto;
import com.sarasavi.connect.dto.DiaryReviewRequest;
import com.sarasavi.connect.exception.BadRequestException;
import com.sarasavi.connect.exception.ForbiddenException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.*;
import com.sarasavi.connect.repository.DiaryReviewRepository;
import com.sarasavi.connect.repository.PlacementRepository;
import com.sarasavi.connect.repository.StudentProfileRepository;
import com.sarasavi.connect.repository.TrainingDiaryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TrainingDiaryService {

    private final TrainingDiaryRepository diaryRepository;
    private final DiaryReviewRepository reviewRepository;
    private final PlacementRepository placementRepository;
    private final StudentProfileRepository profileRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public TrainingDiaryService(
            TrainingDiaryRepository diaryRepository,
            DiaryReviewRepository reviewRepository,
            PlacementRepository placementRepository,
            StudentProfileRepository profileRepository,
            NotificationService notificationService,
            AuditLogService auditLogService) {
        this.diaryRepository = diaryRepository;
        this.reviewRepository = reviewRepository;
        this.placementRepository = placementRepository;
        this.profileRepository = profileRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public DiaryDto saveOrUpdateDiary(Long placementId, DiaryEntryRequest req, User currentUser) {
        if (currentUser.getRole() != Role.STUDENT) {
            throw new ForbiddenException("Only the placed student can create or modify training diaries");
        }

        Placement placement = placementRepository.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found with ID: " + placementId));

        if (!placement.getStudent().getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Cannot create or modify diary for another student's placement");
        }

        if (placement.getStatus() != PlacementStatus.ACTIVE) {
            throw new BadRequestException("Diaries can only be submitted for an ACTIVE placement (Current status: " + placement.getStatus() + ")");
        }

        Optional<TrainingDiary> existingOpt = diaryRepository.findByPlacementIdAndWeekNumber(placementId, req.getWeekNumber());

        TrainingDiary diary;
        if (existingOpt.isPresent()) {
            diary = existingOpt.get();
            // Check if already approved
            if (diary.getStatus() == DiaryStatus.APPROVED) {
                throw new BadRequestException("Approved diary entries are locked and cannot be modified or overwritten");
            }
        } else {
            diary = new TrainingDiary();
            diary.setPlacement(placement);
            diary.setWeekNumber(req.getWeekNumber());
        }

        diary.setStartDate(req.getStartDate());
        diary.setEndDate(req.getEndDate());
        diary.setTasksCompleted(req.getTasksCompleted());
        diary.setSkillsLearned(req.getSkillsLearned());
        diary.setChallengesSolutions(req.getChallengesSolutions());
        diary.setNextWeekGoals(req.getNextWeekGoals());
        diary.setStudentReflection(req.getStudentReflection());

        if (req.isSubmitNow()) {
            diary.setStatus(DiaryStatus.SUBMITTED);
            diary.setSubmittedAt(LocalDateTime.now());
            // Notify supervisor if assigned
            if (placement.getCompanySupervisor() != null) {
                notificationService.createNotification(
                        placement.getCompanySupervisor(),
                        "Diary Submitted for Review",
                        "Trainee " + placement.getStudent().getFullName() + " submitted Week " + req.getWeekNumber() + " training diary.",
                        NotificationType.DIARY_UPDATE,
                        "/diaries"
                );
            }
        } else {
            diary.setStatus(DiaryStatus.DRAFT);
        }

        diary = diaryRepository.save(diary);
        auditLogService.log(currentUser, "SAVE_DIARY", "TrainingDiary", diary.getId(), "Diary Week " + diary.getWeekNumber() + " saved as " + diary.getStatus(), null);

        DiaryDto dto = DiaryDto.fromEntity(diary);
        dto.setReviews(getReviewsForDiary(diary.getId()));
        return dto;
    }

    @Transactional
    public DiaryDto reviewDiary(Long diaryId, DiaryReviewRequest req, User currentUser) {
        TrainingDiary diary = diaryRepository.findById(diaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Diary not found with ID: " + diaryId));

        Placement placement = diary.getPlacement();

        // Enforce supervisor/coordinator check
        if (currentUser.getRole() == Role.COMPANY_SUPERVISOR) {
            if (placement.getCompanySupervisor() != null && !placement.getCompanySupervisor().getId().equals(currentUser.getId())) {
                throw new ForbiddenException("Only the assigned company supervisor can review this diary");
            }
        } else if (currentUser.getRole() != Role.COORDINATOR && currentUser.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Unauthorized to review diaries");
        }

        DiaryStatus prevStatus = diary.getStatus();
        DiaryStatus newStatus = req.getApproved() ? DiaryStatus.APPROVED : DiaryStatus.CHANGES_REQUESTED;

        diary.setStatus(newStatus);
        diary.setReviewedAt(LocalDateTime.now());
        diary = diaryRepository.save(diary);

        // Record review history
        DiaryReview review = new DiaryReview(diary, currentUser, prevStatus, newStatus, req.getComments());
        reviewRepository.save(review);

        // Notify student
        String message = req.getApproved()
                ? "Your Week " + diary.getWeekNumber() + " diary has been APPROVED by supervisor " + currentUser.getFullName() + "."
                : "Changes requested for Week " + diary.getWeekNumber() + " diary: " + req.getComments();
        notificationService.createNotification(
                placement.getStudent().getUser(),
                "Diary Review: Week " + diary.getWeekNumber(),
                message,
                NotificationType.DIARY_UPDATE,
                "/diary"
        );

        auditLogService.log(currentUser, "REVIEW_DIARY", "TrainingDiary", diary.getId(), "Diary reviewed: " + newStatus, null);

        DiaryDto dto = DiaryDto.fromEntity(diary);
        dto.setReviews(getReviewsForDiary(diary.getId()));
        return dto;
    }

    @Transactional(readOnly = true)
    public List<DiaryDto> getDiariesForPlacement(Long placementId, User currentUser) {
        Placement placement = placementRepository.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found with ID: " + placementId));

        if (currentUser.getRole() == Role.STUDENT && !placement.getStudent().getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Cannot view diaries of another student");
        }

        return diaryRepository.findByPlacementIdOrderByWeekNumberAsc(placementId)
                .stream()
                .map(d -> {
                    DiaryDto dto = DiaryDto.fromEntity(d);
                    dto.setReviews(getReviewsForDiary(d.getId()));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<DiaryDto> filterDiaries(Long placementId, DiaryStatus status, User currentUser, int page, int size) {
        Long supervisorId = null;
        if (currentUser.getRole() == Role.COMPANY_SUPERVISOR) {
            supervisorId = currentUser.getId();
        }

        return diaryRepository.filterDiaries(placementId, status, supervisorId, PageRequest.of(page, size))
                .map(d -> {
                    DiaryDto dto = DiaryDto.fromEntity(d);
                    dto.setReviews(getReviewsForDiary(d.getId()));
                    return dto;
                });
    }

    private List<DiaryReviewDto> getReviewsForDiary(Long diaryId) {
        return reviewRepository.findByDiaryIdOrderByCreatedAtDesc(diaryId)
                .stream()
                .map(DiaryReviewDto::fromEntity)
                .collect(Collectors.toList());
    }
}

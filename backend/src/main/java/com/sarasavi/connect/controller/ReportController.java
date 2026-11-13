package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.DashboardStatsDto;
import com.sarasavi.connect.model.*;
import com.sarasavi.connect.repository.*;
import com.sarasavi.connect.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final AuthService authService;
    private final StudentProfileRepository profileRepository;
    private final InternshipRepository internshipRepository;
    private final InternshipApplicationRepository applicationRepository;
    private final PlacementRepository placementRepository;
    private final TrainingDiaryRepository diaryRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    public ReportController(
            AuthService authService,
            StudentProfileRepository profileRepository,
            InternshipRepository internshipRepository,
            InternshipApplicationRepository applicationRepository,
            PlacementRepository placementRepository,
            TrainingDiaryRepository diaryRepository,
            CompanyRepository companyRepository,
            UserRepository userRepository) {
        this.authService = authService;
        this.profileRepository = profileRepository;
        this.internshipRepository = internshipRepository;
        this.applicationRepository = applicationRepository;
        this.placementRepository = placementRepository;
        this.diaryRepository = diaryRepository;
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard-stats")
    public ResponseEntity<DashboardStatsDto> getDashboardStats() {
        User user = authService.getCurrentAuthenticatedUser();
        Map<String, Object> metrics = new HashMap<>();

        if (user.getRole() == Role.STUDENT) {
            StudentProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
            if (profile != null) {
                List<InternshipApplication> myApps = applicationRepository.findByStudentId(profile.getId());
                metrics.put("totalApplications", myApps.size());
                metrics.put("submittedApplications", myApps.stream().filter(a -> a.getStatus() == ApplicationStatus.SUBMITTED).count());
                metrics.put("interviewApplications", myApps.stream().filter(a -> a.getStatus() == ApplicationStatus.INTERVIEW).count());
                metrics.put("offeredApplications", myApps.stream().filter(a -> a.getStatus() == ApplicationStatus.OFFERED).count());
                metrics.put("rejectedApplications", myApps.stream().filter(a -> a.getStatus() == ApplicationStatus.REJECTED).count());

                Placement activePlacement = placementRepository.findByStudentIdAndStatus(profile.getId(), PlacementStatus.ACTIVE).orElse(null);
                metrics.put("hasActivePlacement", activePlacement != null);
                if (activePlacement != null) {
                    metrics.put("activePlacementId", activePlacement.getId());
                    metrics.put("activePlacementCompany", activePlacement.getCompany().getName());
                    metrics.put("activePlacementRole", activePlacement.getInternship().getTitle());

                    List<TrainingDiary> diaries = diaryRepository.findByPlacementIdOrderByWeekNumberAsc(activePlacement.getId());
                    metrics.put("totalDiaries", diaries.size());
                    metrics.put("approvedDiaries", diaries.stream().filter(d -> d.getStatus() == DiaryStatus.APPROVED).count());
                    metrics.put("pendingReviewDiaries", diaries.stream().filter(d -> d.getStatus() == DiaryStatus.SUBMITTED).count());
                    metrics.put("changesRequestedDiaries", diaries.stream().filter(d -> d.getStatus() == DiaryStatus.CHANGES_REQUESTED).count());
                }
            }

        } else if (user.getRole() == Role.COORDINATOR) {
            metrics.put("pendingApprovals", placementRepository.countByStatus(PlacementStatus.PENDING_APPROVAL));
            metrics.put("activePlacements", placementRepository.countByStatus(PlacementStatus.ACTIVE));
            metrics.put("completedPlacements", placementRepository.countByStatus(PlacementStatus.COMPLETED));
            metrics.put("totalStudents", profileRepository.count());
            metrics.put("verifiedCompanies", companyRepository.findByRecognitionStatus(RecognitionStatus.VERIFIED).size());
            metrics.put("pendingVerificationCompanies", companyRepository.findByRecognitionStatus(RecognitionStatus.PENDING_VERIFICATION).size());

        } else if (user.getRole() == Role.COMPANY_SUPERVISOR) {
            Long companyId = user.getCompanyId();
            if (companyId != null) {
                metrics.put("companyApplications", applicationRepository.findByInternshipCompanyId(companyId).size());
                metrics.put("pendingApplications", applicationRepository.countByInternshipCompanyIdAndStatus(companyId, ApplicationStatus.SUBMITTED));
                metrics.put("assignedTrainees", placementRepository.findByCompanySupervisorId(user.getId()).size());
                metrics.put("diariesAwaitingReview", diaryRepository.countByPlacementCompanySupervisorIdAndStatus(user.getId(), DiaryStatus.SUBMITTED));
            }

        } else if (user.getRole() == Role.ADMIN) {
            metrics.put("totalUsers", userRepository.count());
            metrics.put("totalStudents", profileRepository.count());
            metrics.put("totalCompanies", companyRepository.count());
            metrics.put("totalInternships", internshipRepository.count());
            metrics.put("totalPlacements", placementRepository.count());
            metrics.put("activePlacements", placementRepository.countByStatus(PlacementStatus.ACTIVE));
            metrics.put("completedPlacements", placementRepository.countByStatus(PlacementStatus.COMPLETED));
        }

        return ResponseEntity.ok(new DashboardStatsDto(user.getRole().name(), metrics));
    }
}

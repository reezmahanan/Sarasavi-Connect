package com.sarasavi.connect.service;

import com.sarasavi.connect.dto.ApplicationCreateRequest;
import com.sarasavi.connect.dto.ApplicationDecisionRequest;
import com.sarasavi.connect.dto.ApplicationDto;
import com.sarasavi.connect.dto.ApplicationStatusHistoryDto;
import com.sarasavi.connect.exception.BadRequestException;
import com.sarasavi.connect.exception.DuplicateResourceException;
import com.sarasavi.connect.exception.ForbiddenException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.*;
import com.sarasavi.connect.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ApplicationService {

    private final InternshipApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository historyRepository;
    private final InternshipRepository internshipRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final UploadedDocumentRepository documentRepository;
    private final PlacementRepository placementRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public ApplicationService(
            InternshipApplicationRepository applicationRepository,
            ApplicationStatusHistoryRepository historyRepository,
            InternshipRepository internshipRepository,
            StudentProfileRepository studentProfileRepository,
            UploadedDocumentRepository documentRepository,
            PlacementRepository placementRepository,
            NotificationService notificationService,
            AuditLogService auditLogService) {
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
        this.internshipRepository = internshipRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.documentRepository = documentRepository;
        this.placementRepository = placementRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public ApplicationDto applyForInternship(ApplicationCreateRequest req, User currentUser) {
        if (currentUser.getRole() != Role.STUDENT) {
            throw new ForbiddenException("Only registered students can apply for internship opportunities");
        }

        StudentProfile profile = studentProfileRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new BadRequestException("Please complete your student profile before applying"));

        Internship internship = internshipRepository.findById(req.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship listing not found"));

        // Check if listing is closed
        if (internship.getStatus() == InternshipStatus.CLOSED) {
            throw new BadRequestException("This internship listing is closed and no longer accepting applications");
        }

        // Check deadline
        if (internship.getDeadline().isBefore(LocalDate.now())) {
            throw new BadRequestException("The application deadline (" + internship.getDeadline() + ") for this position has passed");
        }

        // Prevent duplicate application
        if (applicationRepository.existsByStudentIdAndInternshipId(profile.getId(), internship.getId())) {
            throw new DuplicateResourceException("You have already submitted an application for this position");
        }

        UploadedDocument cvDoc = null;
        if (req.getCvDocumentId() != null) {
            cvDoc = documentRepository.findById(req.getCvDocumentId()).orElse(null);
        }
        if (cvDoc == null) {
            cvDoc = profile.getCvDocument();
        }

        InternshipApplication app = new InternshipApplication();
        app.setInternship(internship);
        app.setStudent(profile);
        app.setCoverNote(req.getCoverNote());
        app.setCvDocument(cvDoc);
        app.setStatus(ApplicationStatus.SUBMITTED);
        app.setAppliedAt(LocalDateTime.now());

        app = applicationRepository.save(app);

        // Record history
        ApplicationStatusHistory history = new ApplicationStatusHistory(
                app, null, ApplicationStatus.SUBMITTED, currentUser, "Application submitted by student"
        );
        historyRepository.save(history);

        auditLogService.log(currentUser, "APPLY", "InternshipApplication", app.getId(), "Student applied to " + internship.getTitle(), null);

        return ApplicationDto.fromEntity(app);
    }

    @Transactional
    public ApplicationDto updateApplicationDecision(Long applicationId, ApplicationDecisionRequest req, User currentUser) {
        InternshipApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        ApplicationStatus currentStatus = app.getStatus();
        ApplicationStatus newStatus = req.getNewStatus();

        // Enforce role authorization
        if (currentUser.getRole() == Role.COMPANY_SUPERVISOR) {
            if (currentUser.getCompanyId() == null || !currentUser.getCompanyId().equals(app.getInternship().getCompany().getId())) {
                throw new ForbiddenException("Supervisors can only decide on applications to their own organization");
            }
            if (newStatus != ApplicationStatus.UNDER_REVIEW && newStatus != ApplicationStatus.INTERVIEW &&
                newStatus != ApplicationStatus.OFFERED && newStatus != ApplicationStatus.REJECTED) {
                throw new BadRequestException("Company supervisor cannot transition to status: " + newStatus);
            }
        } else if (currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.COORDINATOR) {
            throw new ForbiddenException("Unauthorized to make decisions on applications");
        }

        app.setStatus(newStatus);
        app.setDecisionAt(LocalDateTime.now());
        app.setDecisionNotes(req.getDecisionNotes());
        app = applicationRepository.save(app);

        // Record history
        ApplicationStatusHistory history = new ApplicationStatusHistory(
                app, currentStatus, newStatus, currentUser, req.getDecisionNotes()
        );
        historyRepository.save(history);

        // Notify student
        notificationService.createNotification(
                app.getStudent().getUser(),
                "Application Status Update: " + app.getInternship().getTitle(),
                "Your application status has been updated to " + newStatus + ". Decision note: " + (req.getDecisionNotes() != null ? req.getDecisionNotes() : "N/A"),
                NotificationType.APPLICATION_UPDATE,
                "/applications"
        );

        auditLogService.log(currentUser, "DECISION", "InternshipApplication", app.getId(), "Status changed from " + currentStatus + " to " + newStatus, null);

        return ApplicationDto.fromEntity(app);
    }

    @Transactional
    public ApplicationDto acceptOffer(Long applicationId, User currentUser) {
        if (currentUser.getRole() != Role.STUDENT) {
            throw new ForbiddenException("Only the applicant student can accept an internship offer");
        }

        InternshipApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!app.getStudent().getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("You cannot accept an offer on behalf of another student");
        }

        if (app.getStatus() != ApplicationStatus.OFFERED) {
            throw new BadRequestException("Only applications in OFFERED status can be accepted (current: " + app.getStatus() + ")");
        }

        // Prevent conflicting active placements
        boolean hasActive = placementRepository.existsByStudentIdAndStatusIn(
                app.getStudent().getId(),
                List.of(PlacementStatus.PENDING_APPROVAL, PlacementStatus.ACTIVE)
        );
        if (hasActive) {
            throw new BadRequestException("You already have a pending or active placement. A student cannot hold conflicting active training placements.");
        }

        // Save history
        ApplicationStatusHistory history = new ApplicationStatusHistory(
                app, app.getStatus(), ApplicationStatus.OFFERED, currentUser, "Student accepted company internship offer. Placement approval request initiated."
        );
        historyRepository.save(history);

        // Automatically create Placement Approval Request
        Placement placement = new Placement();
        placement.setApplication(app);
        placement.setStudent(app.getStudent());
        placement.setInternship(app.getInternship());
        placement.setCompany(app.getInternship().getCompany());
        placement.setWorkArrangement(app.getInternship().getWorkArrangement());
        placement.setStatus(PlacementStatus.PENDING_APPROVAL);
        placement.setTrainingObjectives("Industrial training in " + app.getInternship().getTitle() + " adhering to institute curriculum.");
        placement.setStartDate(LocalDate.now().plusWeeks(2));
        placement.setEndDate(LocalDate.now().plusWeeks(2).plusWeeks(app.getInternship().getDurationWeeks()));

        placement = placementRepository.save(placement);

        auditLogService.log(currentUser, "ACCEPT_OFFER", "Placement", placement.getId(), "Student accepted offer and initiated placement approval request", null);

        return ApplicationDto.fromEntity(app);
    }

    @Transactional
    public ApplicationDto withdrawApplication(Long applicationId, String reason, User currentUser) {
        InternshipApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (currentUser.getRole() == Role.STUDENT && !app.getStudent().getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Cannot withdraw another student's application");
        }

        if (app.getStatus() == ApplicationStatus.REJECTED || app.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Application is already " + app.getStatus());
        }

        ApplicationStatus prev = app.getStatus();
        app.setStatus(ApplicationStatus.WITHDRAWN);
        app.setDecisionNotes("Withdrawn by user: " + (reason != null ? reason : "No reason specified"));
        app.setDecisionAt(LocalDateTime.now());
        app = applicationRepository.save(app);

        ApplicationStatusHistory history = new ApplicationStatusHistory(
                app, prev, ApplicationStatus.WITHDRAWN, currentUser, reason
        );
        historyRepository.save(history);

        auditLogService.log(currentUser, "WITHDRAW_APPLICATION", "InternshipApplication", app.getId(), "Application withdrawn", null);

        return ApplicationDto.fromEntity(app);
    }

    @Transactional(readOnly = true)
    public Page<ApplicationDto> getApplications(Long studentId, Long companyId, Long internshipId, ApplicationStatus status, User currentUser, int page, int size) {
        Long filterStudentId = studentId;
        Long filterCompanyId = companyId;

        if (currentUser.getRole() == Role.STUDENT) {
            StudentProfile profile = studentProfileRepository.findByUserId(currentUser.getId()).orElse(null);
            filterStudentId = profile != null ? profile.getId() : -1L;
        } else if (currentUser.getRole() == Role.COMPANY_SUPERVISOR) {
            filterCompanyId = currentUser.getCompanyId();
        }

        return applicationRepository.filterApplications(filterStudentId, filterCompanyId, internshipId, status, PageRequest.of(page, size))
                .map(ApplicationDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public List<ApplicationStatusHistoryDto> getApplicationHistory(Long applicationId) {
        return historyRepository.findByApplicationIdOrderByChangedAtDesc(applicationId)
                .stream()
                .map(ApplicationStatusHistoryDto::fromEntity)
                .collect(Collectors.toList());
    }
}

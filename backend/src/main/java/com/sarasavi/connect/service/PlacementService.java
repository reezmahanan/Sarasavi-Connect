package com.sarasavi.connect.service;

import com.sarasavi.connect.dto.PlacementApprovalRequest;
import com.sarasavi.connect.dto.PlacementDto;
import com.sarasavi.connect.exception.BadRequestException;
import com.sarasavi.connect.exception.ForbiddenException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.*;
import com.sarasavi.connect.repository.EvaluationRepository;
import com.sarasavi.connect.repository.PlacementRepository;
import com.sarasavi.connect.repository.StudentProfileRepository;
import com.sarasavi.connect.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PlacementService {

    private final PlacementRepository placementRepository;
    private final StudentProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final EvaluationRepository evaluationRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public PlacementService(
            PlacementRepository placementRepository,
            StudentProfileRepository profileRepository,
            UserRepository userRepository,
            EvaluationRepository evaluationRepository,
            NotificationService notificationService,
            AuditLogService auditLogService) {
        this.placementRepository = placementRepository;
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.evaluationRepository = evaluationRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public PlacementDto approveOrRejectPlacement(Long placementId, PlacementApprovalRequest req, User coordinator) {
        if (coordinator.getRole() != Role.COORDINATOR && coordinator.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Only academic training coordinators or administrators can approve or reject placements");
        }

        Placement placement = placementRepository.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found with ID: " + placementId));

        if (req.getApproved()) {
            // Check if student already has another ACTIVE placement
            boolean alreadyActive = placementRepository.existsByStudentIdAndStatusIn(
                    placement.getStudent().getId(),
                    List.of(PlacementStatus.ACTIVE)
            );
            if (alreadyActive && placement.getStatus() != PlacementStatus.ACTIVE) {
                throw new BadRequestException("Student already has another active training placement");
            }

            placement.setStatus(PlacementStatus.ACTIVE);
            placement.setCoordinator(coordinator);
            placement.setApprovedAt(LocalDateTime.now());
            placement.setApprovalNotes(req.getReason() != null ? req.getReason() : "Placement approved by coordinator");

            if (req.getCompanySupervisorId() != null) {
                User supervisor = userRepository.findById(req.getCompanySupervisorId())
                        .orElseThrow(() -> new ResourceNotFoundException("Supervisor not found with ID: " + req.getCompanySupervisorId()));
                placement.setCompanySupervisor(supervisor);
            }
            if (req.getStartDate() != null) placement.setStartDate(req.getStartDate());
            if (req.getEndDate() != null) placement.setEndDate(req.getEndDate());
            if (req.getTrainingObjectives() != null) placement.setTrainingObjectives(req.getTrainingObjectives());
            if (req.getWorkArrangement() != null) placement.setWorkArrangement(req.getWorkArrangement());

            placement = placementRepository.save(placement);

            // Notify student
            notificationService.createNotification(
                    placement.getStudent().getUser(),
                    "Placement Approved!",
                    "Your internship placement at " + placement.getCompany().getName() + " has been approved by coordinator " + coordinator.getFullName() + ".",
                    NotificationType.PLACEMENT_UPDATE,
                    "/my-placement"
            );

            // Notify supervisor if assigned
            if (placement.getCompanySupervisor() != null) {
                notificationService.createNotification(
                        placement.getCompanySupervisor(),
                        "Trainee Assigned",
                        "You have been assigned as supervisor for trainee " + placement.getStudent().getFullName() + " at " + placement.getCompany().getName() + ".",
                        NotificationType.PLACEMENT_UPDATE,
                        "/placements"
                );
            }

            auditLogService.log(coordinator, "APPROVE_PLACEMENT", "Placement", placement.getId(), "Coordinator approved placement", null);

        } else {
            placement.setStatus(PlacementStatus.REJECTED);
            placement.setApprovalNotes(req.getReason() != null ? req.getReason() : "Placement rejected by coordinator");
            placement = placementRepository.save(placement);

            notificationService.createNotification(
                    placement.getStudent().getUser(),
                    "Placement Request Rejected",
                    "Your placement request for " + placement.getCompany().getName() + " was rejected. Reason: " + placement.getApprovalNotes(),
                    NotificationType.PLACEMENT_UPDATE,
                    "/my-placement"
            );

            auditLogService.log(coordinator, "REJECT_PLACEMENT", "Placement", placement.getId(), "Coordinator rejected placement: " + req.getReason(), null);
        }

        return PlacementDto.fromEntity(placement);
    }

    @Transactional
    public PlacementDto markComplete(Long placementId, User coordinator) {
        if (coordinator.getRole() != Role.COORDINATOR && coordinator.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Only coordinators or administrators can mark training as completed");
        }

        Placement placement = placementRepository.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found with ID: " + placementId));

        if (!evaluationRepository.existsByPlacementId(placementId)) {
            throw new BadRequestException("Cannot complete placement: Supervisor evaluation has not been submitted yet");
        }

        placement.setStatus(PlacementStatus.COMPLETED);
        placement = placementRepository.save(placement);

        notificationService.createNotification(
                placement.getStudent().getUser(),
                "Training Completed!",
                "Congratulations! Your industrial training at " + placement.getCompany().getName() + " has been certified as COMPLETED. You can now download your Training Summary Record.",
                NotificationType.PLACEMENT_UPDATE,
                "/my-placement"
        );

        auditLogService.log(coordinator, "COMPLETE_PLACEMENT", "Placement", placement.getId(), "Placement marked as completed", null);

        return PlacementDto.fromEntity(placement);
    }

    @Transactional(readOnly = true)
    public Page<PlacementDto> getPlacements(PlacementStatus status, User currentUser, int page, int size) {
        Long filterStudentId = null;
        Long filterCompanyId = null;
        Long filterSupervisorId = null;
        Long filterCoordinatorId = null;

        if (currentUser.getRole() == Role.STUDENT) {
            StudentProfile profile = profileRepository.findByUserId(currentUser.getId()).orElse(null);
            filterStudentId = profile != null ? profile.getId() : -1L;
        } else if (currentUser.getRole() == Role.COMPANY_SUPERVISOR) {
            filterSupervisorId = currentUser.getId();
        }

        return placementRepository.filterPlacements(filterStudentId, filterCompanyId, filterCoordinatorId, filterSupervisorId, status, PageRequest.of(page, size))
                .map(PlacementDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public PlacementDto getPlacementById(Long id, User currentUser) {
        Placement placement = placementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found with ID: " + id));

        // Ownership checks
        if (currentUser.getRole() == Role.STUDENT && !placement.getStudent().getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Students may only view their own placement record");
        }

        return PlacementDto.fromEntity(placement);
    }

    @Transactional(readOnly = true)
    public PlacementDto getStudentActivePlacement(Long userId) {
        StudentProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        Placement placement = placementRepository.findByStudentIdAndStatus(profile.getId(), PlacementStatus.ACTIVE)
                .or(() -> placementRepository.findByStudentIdAndStatus(profile.getId(), PlacementStatus.PENDING_APPROVAL))
                .or(() -> placementRepository.findByStudentIdAndStatus(profile.getId(), PlacementStatus.COMPLETED))
                .orElse(null);

        return placement != null ? PlacementDto.fromEntity(placement) : null;
    }
}

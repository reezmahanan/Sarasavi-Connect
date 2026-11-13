package com.sarasavi.connect.service;

import com.sarasavi.connect.dto.EvaluationDto;
import com.sarasavi.connect.dto.EvaluationRequest;
import com.sarasavi.connect.exception.BadRequestException;
import com.sarasavi.connect.exception.ForbiddenException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.Evaluation;
import com.sarasavi.connect.model.NotificationType;
import com.sarasavi.connect.model.Placement;
import com.sarasavi.connect.model.Role;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.repository.EvaluationRepository;
import com.sarasavi.connect.repository.PlacementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Optional;

@Service
public class EvaluationService {

    private final EvaluationRepository evaluationRepository;
    private final PlacementRepository placementRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public EvaluationService(
            EvaluationRepository evaluationRepository,
            PlacementRepository placementRepository,
            NotificationService notificationService,
            AuditLogService auditLogService) {
        this.evaluationRepository = evaluationRepository;
        this.placementRepository = placementRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public EvaluationDto submitEvaluation(Long placementId, EvaluationRequest req, User currentUser) {
        Placement placement = placementRepository.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found"));

        if (currentUser.getRole() == Role.COMPANY_SUPERVISOR) {
            if (placement.getCompanySupervisor() != null && !placement.getCompanySupervisor().getId().equals(currentUser.getId())) {
                throw new ForbiddenException("Only the assigned company supervisor can evaluate this trainee");
            }
        } else if (currentUser.getRole() != Role.COORDINATOR && currentUser.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Unauthorized to submit supervisor evaluations");
        }

        Optional<Evaluation> existingOpt = evaluationRepository.findByPlacementId(placementId);
        Evaluation evaluation = existingOpt.orElseGet(Evaluation::new);

        evaluation.setPlacement(placement);
        evaluation.setSupervisor(currentUser);
        evaluation.setTechnicalRating(req.getTechnicalRating());
        evaluation.setCommunicationRating(req.getCommunicationRating());
        evaluation.setTeamworkRating(req.getTeamworkRating());
        evaluation.setProfessionalismRating(req.getProfessionalismRating());
        evaluation.setLearningRating(req.getLearningRating());
        evaluation.setFeedback(req.getFeedback());
        evaluation.setEvaluationDate(LocalDate.now());

        evaluation = evaluationRepository.save(evaluation);

        // Notify student & coordinator
        notificationService.createNotification(
                placement.getStudent().getUser(),
                "Supervisor Evaluation Submitted",
                "Your company supervisor has submitted your final performance evaluation for your training at " + placement.getCompany().getName() + ".",
                NotificationType.EVALUATION_UPDATE,
                "/my-placement"
        );

        if (placement.getCoordinator() != null) {
            notificationService.createNotification(
                    placement.getCoordinator(),
                    "Trainee Evaluation Ready for Completion Sign-off",
                    "Supervisor evaluation submitted for " + placement.getStudent().getFullName() + " at " + placement.getCompany().getName() + ".",
                    NotificationType.EVALUATION_UPDATE,
                    "/placements"
            );
        }

        auditLogService.log(currentUser, "SUBMIT_EVALUATION", "Evaluation", evaluation.getId(), "Submitted evaluation for placement " + placementId, null);

        return EvaluationDto.fromEntity(evaluation);
    }

    @Transactional(readOnly = true)
    public EvaluationDto getEvaluationByPlacement(Long placementId, User currentUser) {
        Placement placement = placementRepository.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found"));

        if (currentUser.getRole() == Role.STUDENT && !placement.getStudent().getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Cannot access evaluation of another trainee");
        }

        Evaluation eval = evaluationRepository.findByPlacementId(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("No evaluation submitted for this placement yet"));

        return EvaluationDto.fromEntity(eval);
    }
}

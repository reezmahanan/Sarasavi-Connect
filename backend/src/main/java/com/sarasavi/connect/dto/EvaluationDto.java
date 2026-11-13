package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.Evaluation;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class EvaluationDto {
    private Long id;
    private Long placementId;
    private Long supervisorId;
    private String supervisorName;
    private Integer technicalRating;
    private Integer communicationRating;
    private Integer teamworkRating;
    private Integer professionalismRating;
    private Integer learningRating;
    private Double averageRating;
    private String feedback;
    private LocalDate evaluationDate;
    private LocalDateTime createdAt;

    public EvaluationDto() {}

    public static EvaluationDto fromEntity(Evaluation evaluation) {
        EvaluationDto dto = new EvaluationDto();
        dto.setId(evaluation.getId());
        dto.setPlacementId(evaluation.getPlacement() != null ? evaluation.getPlacement().getId() : null);
        if (evaluation.getSupervisor() != null) {
            dto.setSupervisorId(evaluation.getSupervisor().getId());
            dto.setSupervisorName(evaluation.getSupervisor().getFullName());
        }
        dto.setTechnicalRating(evaluation.getTechnicalRating());
        dto.setCommunicationRating(evaluation.getCommunicationRating());
        dto.setTeamworkRating(evaluation.getTeamworkRating());
        dto.setProfessionalismRating(evaluation.getProfessionalismRating());
        dto.setLearningRating(evaluation.getLearningRating());
        double avg = (evaluation.getTechnicalRating() + evaluation.getCommunicationRating() +
                evaluation.getTeamworkRating() + evaluation.getProfessionalismRating() +
                evaluation.getLearningRating()) / 5.0;
        dto.setAverageRating(Math.round(avg * 100.0) / 100.0);
        dto.setFeedback(evaluation.getFeedback());
        dto.setEvaluationDate(evaluation.getEvaluationDate());
        dto.setCreatedAt(evaluation.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPlacementId() { return placementId; }
    public void setPlacementId(Long placementId) { this.placementId = placementId; }

    public Long getSupervisorId() { return supervisorId; }
    public void setSupervisorId(Long supervisorId) { this.supervisorId = supervisorId; }

    public String getSupervisorName() { return supervisorName; }
    public void setSupervisorName(String supervisorName) { this.supervisorName = supervisorName; }

    public Integer getTechnicalRating() { return technicalRating; }
    public void setTechnicalRating(Integer technicalRating) { this.technicalRating = technicalRating; }

    public Integer getCommunicationRating() { return communicationRating; }
    public void setCommunicationRating(Integer communicationRating) { this.communicationRating = communicationRating; }

    public Integer getTeamworkRating() { return teamworkRating; }
    public void setTeamworkRating(Integer teamworkRating) { this.teamworkRating = teamworkRating; }

    public Integer getProfessionalismRating() { return professionalismRating; }
    public void setProfessionalismRating(Integer professionalismRating) { this.professionalismRating = professionalismRating; }

    public Integer getLearningRating() { return learningRating; }
    public void setLearningRating(Integer learningRating) { this.learningRating = learningRating; }

    public Double getAverageRating() { return averageRating; }
    public void setAverageRating(Double averageRating) { this.averageRating = averageRating; }

    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }

    public LocalDate getEvaluationDate() { return evaluationDate; }
    public void setEvaluationDate(LocalDate evaluationDate) { this.evaluationDate = evaluationDate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

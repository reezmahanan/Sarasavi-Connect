package com.sarasavi.connect.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class EvaluationRequest {

    @NotNull(message = "Technical rating is required (1-5)")
    @Min(1) @Max(5)
    private Integer technicalRating;

    @NotNull(message = "Communication rating is required (1-5)")
    @Min(1) @Max(5)
    private Integer communicationRating;

    @NotNull(message = "Teamwork rating is required (1-5)")
    @Min(1) @Max(5)
    private Integer teamworkRating;

    @NotNull(message = "Professionalism rating is required (1-5)")
    @Min(1) @Max(5)
    private Integer professionalismRating;

    @NotNull(message = "Learning rating is required (1-5)")
    @Min(1) @Max(5)
    private Integer learningRating;

    @NotBlank(message = "Written supervisor feedback is required")
    private String feedback;

    public EvaluationRequest() {}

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

    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }
}

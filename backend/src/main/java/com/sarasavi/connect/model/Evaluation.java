package com.sarasavi.connect.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "evaluations")
public class Evaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "placement_id", nullable = false, unique = true)
    private Placement placement;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "supervisor_id", nullable = false)
    private User supervisor;

    @Column(name = "technical_rating", nullable = false)
    private Integer technicalRating; // 1-5

    @Column(name = "communication_rating", nullable = false)
    private Integer communicationRating; // 1-5

    @Column(name = "teamwork_rating", nullable = false)
    private Integer teamworkRating; // 1-5

    @Column(name = "professionalism_rating", nullable = false)
    private Integer professionalismRating; // 1-5

    @Column(name = "learning_rating", nullable = false)
    private Integer learningRating; // 1-5

    @Column(columnDefinition = "TEXT")
    private String feedback;

    @Column(name = "evaluation_date", nullable = false)
    private LocalDate evaluationDate;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Evaluation() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Placement getPlacement() { return placement; }
    public void setPlacement(Placement placement) { this.placement = placement; }

    public User getSupervisor() { return supervisor; }
    public void setSupervisor(User supervisor) { this.supervisor = supervisor; }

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

    public LocalDate getEvaluationDate() { return evaluationDate; }
    public void setEvaluationDate(LocalDate evaluationDate) { this.evaluationDate = evaluationDate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

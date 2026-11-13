package com.sarasavi.connect.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_analyses")
public class AiAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "internship_id")
    private Internship internship;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cv_document_id")
    private UploadedDocument cvDocument;

    @Enumerated(EnumType.STRING)
    @Column(name = "analysis_type", nullable = false, length = 50)
    private AnalysisType analysisType;

    @Column(name = "matched_skills_json", columnDefinition = "TEXT")
    private String matchedSkillsJson;

    @Column(name = "missing_skills_json", columnDefinition = "TEXT")
    private String missingSkillsJson;

    @Column(name = "relevant_projects_json", columnDefinition = "TEXT")
    private String relevantProjectsJson;

    @Column(name = "suggested_improvements_json", columnDefinition = "TEXT")
    private String suggestedImprovementsJson;

    @Column(name = "learning_tasks_json", columnDefinition = "TEXT")
    private String learningTasksJson;

    @Column(name = "limitations_json", columnDefinition = "TEXT")
    private String limitationsJson;

    @Column(name = "model_used", length = 100)
    private String modelUsed;

    @Column(name = "is_mock")
    private boolean isMock = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public AiAnalysis() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Internship getInternship() { return internship; }
    public void setInternship(Internship internship) { this.internship = internship; }

    public UploadedDocument getCvDocument() { return cvDocument; }
    public void setCvDocument(UploadedDocument cvDocument) { this.cvDocument = cvDocument; }

    public AnalysisType getAnalysisType() { return analysisType; }
    public void setAnalysisType(AnalysisType analysisType) { this.analysisType = analysisType; }

    public String getMatchedSkillsJson() { return matchedSkillsJson; }
    public void setMatchedSkillsJson(String matchedSkillsJson) { this.matchedSkillsJson = matchedSkillsJson; }

    public String getMissingSkillsJson() { return missingSkillsJson; }
    public void setMissingSkillsJson(String missingSkillsJson) { this.missingSkillsJson = missingSkillsJson; }

    public String getRelevantProjectsJson() { return relevantProjectsJson; }
    public void setRelevantProjectsJson(String relevantProjectsJson) { this.relevantProjectsJson = relevantProjectsJson; }

    public String getSuggestedImprovementsJson() { return suggestedImprovementsJson; }
    public void setSuggestedImprovementsJson(String suggestedImprovementsJson) { this.suggestedImprovementsJson = suggestedImprovementsJson; }

    public String getLearningTasksJson() { return learningTasksJson; }
    public void setLearningTasksJson(String learningTasksJson) { this.learningTasksJson = learningTasksJson; }

    public String getLimitationsJson() { return limitationsJson; }
    public void setLimitationsJson(String limitationsJson) { this.limitationsJson = limitationsJson; }

    public String getModelUsed() { return modelUsed; }
    public void setModelUsed(String modelUsed) { this.modelUsed = modelUsed; }

    public boolean isMock() { return isMock; }
    public void setMock(boolean mock) { isMock = mock; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

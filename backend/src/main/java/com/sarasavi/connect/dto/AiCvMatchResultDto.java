package com.sarasavi.connect.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AiCvMatchResultDto {

    public static class SkillMatchItem {
        private String skill;
        private String cvEvidence;

        public SkillMatchItem() {}
        public SkillMatchItem(String skill, String cvEvidence) {
            this.skill = skill;
            this.cvEvidence = cvEvidence;
        }

        public String getSkill() { return skill; }
        public void setSkill(String skill) { this.skill = skill; }

        public String getCvEvidence() { return cvEvidence; }
        public void setCvEvidence(String cvEvidence) { this.cvEvidence = cvEvidence; }
    }

    public static class MissingSkillItem {
        private String skill;
        private String note;

        public MissingSkillItem() {}
        public MissingSkillItem(String skill, String note) {
            this.skill = skill;
            this.note = note;
        }

        public String getSkill() { return skill; }
        public void setSkill(String skill) { this.skill = skill; }

        public String getNote() { return note; }
        public void setNote(String note) { this.note = note; }
    }

    private Long analysisId;
    private Long internshipId;
    private String internshipTitle;
    private List<SkillMatchItem> matchedSkills;
    private List<MissingSkillItem> missingSkills;
    private List<String> relevantProjectsAndExperience;
    private List<String> suggestedImprovements;
    private List<String> learningTasks;
    private List<String> limitations;
    private String modelUsed;
    private boolean isMock;
    private String providerLabel;
    private LocalDateTime timestamp = LocalDateTime.now();

    public AiCvMatchResultDto() {}

    public Long getAnalysisId() { return analysisId; }
    public void setAnalysisId(Long analysisId) { this.analysisId = analysisId; }

    public Long getInternshipId() { return internshipId; }
    public void setInternshipId(Long internshipId) { this.internshipId = internshipId; }

    public String getInternshipTitle() { return internshipTitle; }
    public void setInternshipTitle(String internshipTitle) { this.internshipTitle = internshipTitle; }

    public List<SkillMatchItem> getMatchedSkills() { return matchedSkills; }
    public void setMatchedSkills(List<SkillMatchItem> matchedSkills) { this.matchedSkills = matchedSkills; }

    public List<MissingSkillItem> getMissingSkills() { return missingSkills; }
    public void setMissingSkills(List<MissingSkillItem> missingSkills) { this.missingSkills = missingSkills; }

    public List<String> getRelevantProjectsAndExperience() { return relevantProjectsAndExperience; }
    public void setRelevantProjectsAndExperience(List<String> relevantProjectsAndExperience) { this.relevantProjectsAndExperience = relevantProjectsAndExperience; }

    public List<String> getSuggestedImprovements() { return suggestedImprovements; }
    public void setSuggestedImprovements(List<String> suggestedImprovements) { this.suggestedImprovements = suggestedImprovements; }

    public List<String> getLearningTasks() { return learningTasks; }
    public void setLearningTasks(List<String> learningTasks) { this.learningTasks = learningTasks; }

    public List<String> getLimitations() { return limitations; }
    public void setLimitations(List<String> limitations) { this.limitations = limitations; }

    public String getModelUsed() { return modelUsed; }
    public void setModelUsed(String modelUsed) { this.modelUsed = modelUsed; }

    public boolean isMock() { return isMock; }
    public void setMock(boolean mock) { isMock = mock; }

    public String getProviderLabel() { return providerLabel; }
    public void setProviderLabel(String providerLabel) { this.providerLabel = providerLabel; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}

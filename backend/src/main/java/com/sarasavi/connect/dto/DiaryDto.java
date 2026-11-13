package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.DiaryStatus;
import com.sarasavi.connect.model.TrainingDiary;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class DiaryDto {
    private Long id;
    private Long placementId;
    private Long studentId;
    private String studentName;
    private Integer weekNumber;
    private LocalDate startDate;
    private LocalDate endDate;
    private String tasksCompleted;
    private String skillsLearned;
    private String challengesSolutions;
    private String nextWeekGoals;
    private String studentReflection;
    private DiaryStatus status;
    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<DiaryReviewDto> reviews = new ArrayList<>();

    public DiaryDto() {}

    public static DiaryDto fromEntity(TrainingDiary diary) {
        DiaryDto dto = new DiaryDto();
        dto.setId(diary.getId());
        if (diary.getPlacement() != null) {
            dto.setPlacementId(diary.getPlacement().getId());
            if (diary.getPlacement().getStudent() != null) {
                dto.setStudentId(diary.getPlacement().getStudent().getId());
                dto.setStudentName(diary.getPlacement().getStudent().getFullName());
            }
        }
        dto.setWeekNumber(diary.getWeekNumber());
        dto.setStartDate(diary.getStartDate());
        dto.setEndDate(diary.getEndDate());
        dto.setTasksCompleted(diary.getTasksCompleted());
        dto.setSkillsLearned(diary.getSkillsLearned());
        dto.setChallengesSolutions(diary.getChallengesSolutions());
        dto.setNextWeekGoals(diary.getNextWeekGoals());
        dto.setStudentReflection(diary.getStudentReflection());
        dto.setStatus(diary.getStatus());
        dto.setSubmittedAt(diary.getSubmittedAt());
        dto.setReviewedAt(diary.getReviewedAt());
        dto.setCreatedAt(diary.getCreatedAt());
        dto.setUpdatedAt(diary.getUpdatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPlacementId() { return placementId; }
    public void setPlacementId(Long placementId) { this.placementId = placementId; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public Integer getWeekNumber() { return weekNumber; }
    public void setWeekNumber(Integer weekNumber) { this.weekNumber = weekNumber; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public String getTasksCompleted() { return tasksCompleted; }
    public void setTasksCompleted(String tasksCompleted) { this.tasksCompleted = tasksCompleted; }

    public String getSkillsLearned() { return skillsLearned; }
    public void setSkillsLearned(String skillsLearned) { this.skillsLearned = skillsLearned; }

    public String getChallengesSolutions() { return challengesSolutions; }
    public void setChallengesSolutions(String challengesSolutions) { this.challengesSolutions = challengesSolutions; }

    public String getNextWeekGoals() { return nextWeekGoals; }
    public void setNextWeekGoals(String nextWeekGoals) { this.nextWeekGoals = nextWeekGoals; }

    public String getStudentReflection() { return studentReflection; }
    public void setStudentReflection(String studentReflection) { this.studentReflection = studentReflection; }

    public DiaryStatus getStatus() { return status; }
    public void setStatus(DiaryStatus status) { this.status = status; }

    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }

    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public List<DiaryReviewDto> getReviews() { return reviews; }
    public void setReviews(List<DiaryReviewDto> reviews) { this.reviews = reviews; }
}

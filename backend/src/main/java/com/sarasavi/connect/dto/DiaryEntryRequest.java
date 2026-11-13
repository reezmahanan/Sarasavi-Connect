package com.sarasavi.connect.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class DiaryEntryRequest {

    @NotNull(message = "Week number is required")
    private Integer weekNumber;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    private String tasksCompleted;
    private String skillsLearned;
    private String challengesSolutions;
    private String nextWeekGoals;
    private String studentReflection;
    private boolean submitNow = false; // if true, status set to SUBMITTED, else DRAFT

    public DiaryEntryRequest() {}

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

    public boolean isSubmitNow() { return submitNow; }
    public void setSubmitNow(boolean submitNow) { this.submitNow = submitNow; }
}

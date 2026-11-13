package com.sarasavi.connect.dto;

import java.util.List;

public class AiDiaryDraftResultDto {
    private String tasksCompletedDraft;
    private String skillsLearnedDraft;
    private String challengesSolutionsDraft;
    private String nextWeekGoalsDraft;
    private String studentReflectionDraft;
    private List<String> itemsNeedingUserInput;
    private boolean isMock;
    private String providerLabel;

    public AiDiaryDraftResultDto() {}

    public String getTasksCompletedDraft() { return tasksCompletedDraft; }
    public void setTasksCompletedDraft(String tasksCompletedDraft) { this.tasksCompletedDraft = tasksCompletedDraft; }

    public String getSkillsLearnedDraft() { return skillsLearnedDraft; }
    public void setSkillsLearnedDraft(String skillsLearnedDraft) { this.skillsLearnedDraft = skillsLearnedDraft; }

    public String getChallengesSolutionsDraft() { return challengesSolutionsDraft; }
    public void setChallengesSolutionsDraft(String challengesSolutionsDraft) { this.challengesSolutionsDraft = challengesSolutionsDraft; }

    public String getNextWeekGoalsDraft() { return nextWeekGoalsDraft; }
    public void setNextWeekGoalsDraft(String nextWeekGoalsDraft) { this.nextWeekGoalsDraft = nextWeekGoalsDraft; }

    public String getStudentReflectionDraft() { return studentReflectionDraft; }
    public void setStudentReflectionDraft(String studentReflectionDraft) { this.studentReflectionDraft = studentReflectionDraft; }

    public List<String> getItemsNeedingUserInput() { return itemsNeedingUserInput; }
    public void setItemsNeedingUserInput(List<String> itemsNeedingUserInput) { this.itemsNeedingUserInput = itemsNeedingUserInput; }

    public boolean isMock() { return isMock; }
    public void setMock(boolean mock) { isMock = mock; }

    public String getProviderLabel() { return providerLabel; }
    public void setProviderLabel(String providerLabel) { this.providerLabel = providerLabel; }
}

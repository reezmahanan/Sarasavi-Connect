package com.sarasavi.connect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AiDiaryDraftRequest {

    @NotNull(message = "Placement ID is required")
    private Long placementId;

    @NotNull(message = "Week number is required")
    private Integer weekNumber;

    @NotBlank(message = "Raw task notes are required")
    private String rawNotes;

    public AiDiaryDraftRequest() {}

    public Long getPlacementId() { return placementId; }
    public void setPlacementId(Long placementId) { this.placementId = placementId; }

    public Integer getWeekNumber() { return weekNumber; }
    public void setWeekNumber(Integer weekNumber) { this.weekNumber = weekNumber; }

    public String getRawNotes() { return rawNotes; }
    public void setRawNotes(String rawNotes) { this.rawNotes = rawNotes; }
}

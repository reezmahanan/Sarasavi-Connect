package com.sarasavi.connect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class DiaryReviewRequest {

    @NotNull(message = "Review decision is required (approved: true/false)")
    private Boolean approved;

    @NotBlank(message = "Supervisor review comments are required")
    private String comments;

    public DiaryReviewRequest() {}

    public Boolean getApproved() { return approved; }
    public void setApproved(Boolean approved) { this.approved = approved; }

    public String getComments() { return comments; }
    public void setComments(String comments) { this.comments = comments; }
}

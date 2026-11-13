package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.ApplicationStatus;
import jakarta.validation.constraints.NotNull;

public class ApplicationDecisionRequest {

    @NotNull(message = "New status is required")
    private ApplicationStatus newStatus;

    private String decisionNotes;

    public ApplicationDecisionRequest() {}

    public ApplicationStatus getNewStatus() { return newStatus; }
    public void setNewStatus(ApplicationStatus newStatus) { this.newStatus = newStatus; }

    public String getDecisionNotes() { return decisionNotes; }
    public void setDecisionNotes(String decisionNotes) { this.decisionNotes = decisionNotes; }
}

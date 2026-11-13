package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.WorkArrangement;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class PlacementApprovalRequest {

    @NotNull(message = "Decision (approved: true/false) is required")
    private Boolean approved;

    private Long companySupervisorId;
    private LocalDate startDate;
    private LocalDate endDate;
    private String trainingObjectives;
    private WorkArrangement workArrangement;
    private String reason; // Notes or rejection reason

    public PlacementApprovalRequest() {}

    public Boolean getApproved() { return approved; }
    public void setApproved(Boolean approved) { this.approved = approved; }

    public Long getCompanySupervisorId() { return companySupervisorId; }
    public void setCompanySupervisorId(Long companySupervisorId) { this.companySupervisorId = companySupervisorId; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public String getTrainingObjectives() { return trainingObjectives; }
    public void setTrainingObjectives(String trainingObjectives) { this.trainingObjectives = trainingObjectives; }

    public WorkArrangement getWorkArrangement() { return workArrangement; }
    public void setWorkArrangement(WorkArrangement workArrangement) { this.workArrangement = workArrangement; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}

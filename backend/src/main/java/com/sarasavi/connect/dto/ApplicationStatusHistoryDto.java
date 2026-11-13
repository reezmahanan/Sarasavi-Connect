package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.ApplicationStatus;
import com.sarasavi.connect.model.ApplicationStatusHistory;

import java.time.LocalDateTime;

public class ApplicationStatusHistoryDto {
    private Long id;
    private Long applicationId;
    private ApplicationStatus previousStatus;
    private ApplicationStatus newStatus;
    private String changedByName;
    private String notes;
    private LocalDateTime changedAt;

    public ApplicationStatusHistoryDto() {}

    public static ApplicationStatusHistoryDto fromEntity(ApplicationStatusHistory history) {
        ApplicationStatusHistoryDto dto = new ApplicationStatusHistoryDto();
        dto.setId(history.getId());
        dto.setApplicationId(history.getApplication() != null ? history.getApplication().getId() : null);
        dto.setPreviousStatus(history.getPreviousStatus());
        dto.setNewStatus(history.getNewStatus());
        dto.setChangedByName(history.getChangedBy() != null ? history.getChangedBy().getFullName() : null);
        dto.setNotes(history.getNotes());
        dto.setChangedAt(history.getChangedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getApplicationId() { return applicationId; }
    public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }

    public ApplicationStatus getPreviousStatus() { return previousStatus; }
    public void setPreviousStatus(ApplicationStatus previousStatus) { this.previousStatus = previousStatus; }

    public ApplicationStatus getNewStatus() { return newStatus; }
    public void setNewStatus(ApplicationStatus newStatus) { this.newStatus = newStatus; }

    public String getChangedByName() { return changedByName; }
    public void setChangedByName(String changedByName) { this.changedByName = changedByName; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getChangedAt() { return changedAt; }
    public void setChangedAt(LocalDateTime changedAt) { this.changedAt = changedAt; }
}

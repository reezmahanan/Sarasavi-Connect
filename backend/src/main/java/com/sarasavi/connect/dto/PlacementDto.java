package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.Placement;
import com.sarasavi.connect.model.PlacementStatus;
import com.sarasavi.connect.model.WorkArrangement;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class PlacementDto {
    private Long id;
    private Long applicationId;
    private Long studentId;
    private String studentSystemId;
    private String studentName;
    private String studentEmail;
    private Long internshipId;
    private String internshipTitle;
    private Long companyId;
    private String companyName;
    private Long coordinatorId;
    private String coordinatorName;
    private Long companySupervisorId;
    private String companySupervisorName;
    private LocalDate startDate;
    private LocalDate endDate;
    private String trainingObjectives;
    private WorkArrangement workArrangement;
    private PlacementStatus status;
    private String approvalNotes;
    private LocalDateTime approvedAt;
    private LocalDateTime createdAt;

    public PlacementDto() {}

    public static PlacementDto fromEntity(Placement placement) {
        PlacementDto dto = new PlacementDto();
        dto.setId(placement.getId());
        dto.setApplicationId(placement.getApplication() != null ? placement.getApplication().getId() : null);
        if (placement.getStudent() != null) {
            dto.setStudentId(placement.getStudent().getId());
            dto.setStudentSystemId(placement.getStudent().getStudentId());
            dto.setStudentName(placement.getStudent().getFullName());
            dto.setStudentEmail(placement.getStudent().getEmail());
        }
        if (placement.getInternship() != null) {
            dto.setInternshipId(placement.getInternship().getId());
            dto.setInternshipTitle(placement.getInternship().getTitle());
        }
        if (placement.getCompany() != null) {
            dto.setCompanyId(placement.getCompany().getId());
            dto.setCompanyName(placement.getCompany().getName());
        }
        if (placement.getCoordinator() != null) {
            dto.setCoordinatorId(placement.getCoordinator().getId());
            dto.setCoordinatorName(placement.getCoordinator().getFullName());
        }
        if (placement.getCompanySupervisor() != null) {
            dto.setCompanySupervisorId(placement.getCompanySupervisor().getId());
            dto.setCompanySupervisorName(placement.getCompanySupervisor().getFullName());
        }
        dto.setStartDate(placement.getStartDate());
        dto.setEndDate(placement.getEndDate());
        dto.setTrainingObjectives(placement.getTrainingObjectives());
        dto.setWorkArrangement(placement.getWorkArrangement());
        dto.setStatus(placement.getStatus());
        dto.setApprovalNotes(placement.getApprovalNotes());
        dto.setApprovedAt(placement.getApprovedAt());
        dto.setCreatedAt(placement.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getApplicationId() { return applicationId; }
    public void setApplicationId(Long applicationId) { this.applicationId = applicationId; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentSystemId() { return studentSystemId; }
    public void setStudentSystemId(String studentSystemId) { this.studentSystemId = studentSystemId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getStudentEmail() { return studentEmail; }
    public void setStudentEmail(String studentEmail) { this.studentEmail = studentEmail; }

    public Long getInternshipId() { return internshipId; }
    public void setInternshipId(Long internshipId) { this.internshipId = internshipId; }

    public String getInternshipTitle() { return internshipTitle; }
    public void setInternshipTitle(String internshipTitle) { this.internshipTitle = internshipTitle; }

    public Long getCompanyId() { return companyId; }
    public void setCompanyId(Long companyId) { this.companyId = companyId; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public Long getCoordinatorId() { return coordinatorId; }
    public void setCoordinatorId(Long coordinatorId) { this.coordinatorId = coordinatorId; }

    public String getCoordinatorName() { return coordinatorName; }
    public void setCoordinatorName(String coordinatorName) { this.coordinatorName = coordinatorName; }

    public Long getCompanySupervisorId() { return companySupervisorId; }
    public void setCompanySupervisorId(Long companySupervisorId) { this.companySupervisorId = companySupervisorId; }

    public String getCompanySupervisorName() { return companySupervisorName; }
    public void setCompanySupervisorName(String companySupervisorName) { this.companySupervisorName = companySupervisorName; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public String getTrainingObjectives() { return trainingObjectives; }
    public void setTrainingObjectives(String trainingObjectives) { this.trainingObjectives = trainingObjectives; }

    public WorkArrangement getWorkArrangement() { return workArrangement; }
    public void setWorkArrangement(WorkArrangement workArrangement) { this.workArrangement = workArrangement; }

    public PlacementStatus getStatus() { return status; }
    public void setStatus(PlacementStatus status) { this.status = status; }

    public String getApprovalNotes() { return approvalNotes; }
    public void setApprovalNotes(String approvalNotes) { this.approvalNotes = approvalNotes; }

    public LocalDateTime getApprovedAt() { return approvedAt; }
    public void setApprovedAt(LocalDateTime approvedAt) { this.approvedAt = approvedAt; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

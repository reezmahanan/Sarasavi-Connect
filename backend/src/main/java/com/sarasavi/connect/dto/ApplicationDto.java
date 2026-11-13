package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.ApplicationStatus;
import com.sarasavi.connect.model.InternshipApplication;

import java.time.LocalDateTime;

public class ApplicationDto {
    private Long id;
    private Long internshipId;
    private String internshipTitle;
    private Long companyId;
    private String companyName;
    private Long studentId;
    private String studentSystemId;
    private String studentName;
    private String studentEmail;
    private String coverNote;
    private Long cvDocumentId;
    private String cvFilename;
    private ApplicationStatus status;
    private LocalDateTime appliedAt;
    private LocalDateTime decisionAt;
    private String decisionNotes;

    public ApplicationDto() {}

    public static ApplicationDto fromEntity(InternshipApplication app) {
        ApplicationDto dto = new ApplicationDto();
        dto.setId(app.getId());
        if (app.getInternship() != null) {
            dto.setInternshipId(app.getInternship().getId());
            dto.setInternshipTitle(app.getInternship().getTitle());
            if (app.getInternship().getCompany() != null) {
                dto.setCompanyId(app.getInternship().getCompany().getId());
                dto.setCompanyName(app.getInternship().getCompany().getName());
            }
        }
        if (app.getStudent() != null) {
            dto.setStudentId(app.getStudent().getId());
            dto.setStudentSystemId(app.getStudent().getStudentId());
            dto.setStudentName(app.getStudent().getFullName());
            dto.setStudentEmail(app.getStudent().getEmail());
        }
        dto.setCoverNote(app.getCoverNote());
        if (app.getCvDocument() != null) {
            dto.setCvDocumentId(app.getCvDocument().getId());
            dto.setCvFilename(app.getCvDocument().getOriginalFilename());
        }
        dto.setStatus(app.getStatus());
        dto.setAppliedAt(app.getAppliedAt());
        dto.setDecisionAt(app.getDecisionAt());
        dto.setDecisionNotes(app.getDecisionNotes());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getInternshipId() { return internshipId; }
    public void setInternshipId(Long internshipId) { this.internshipId = internshipId; }

    public String getInternshipTitle() { return internshipTitle; }
    public void setInternshipTitle(String internshipTitle) { this.internshipTitle = internshipTitle; }

    public Long getCompanyId() { return companyId; }
    public void setCompanyId(Long companyId) { this.companyId = companyId; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStudentSystemId() { return studentSystemId; }
    public void setStudentSystemId(String studentSystemId) { this.studentSystemId = studentSystemId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getStudentEmail() { return studentEmail; }
    public void setStudentEmail(String studentEmail) { this.studentEmail = studentEmail; }

    public String getCoverNote() { return coverNote; }
    public void setCoverNote(String coverNote) { this.coverNote = coverNote; }

    public Long getCvDocumentId() { return cvDocumentId; }
    public void setCvDocumentId(Long cvDocumentId) { this.cvDocumentId = cvDocumentId; }

    public String getCvFilename() { return cvFilename; }
    public void setCvFilename(String cvFilename) { this.cvFilename = cvFilename; }

    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }

    public LocalDateTime getAppliedAt() { return appliedAt; }
    public void setAppliedAt(LocalDateTime appliedAt) { this.appliedAt = appliedAt; }

    public LocalDateTime getDecisionAt() { return decisionAt; }
    public void setDecisionAt(LocalDateTime decisionAt) { this.decisionAt = decisionAt; }

    public String getDecisionNotes() { return decisionNotes; }
    public void setDecisionNotes(String decisionNotes) { this.decisionNotes = decisionNotes; }
}

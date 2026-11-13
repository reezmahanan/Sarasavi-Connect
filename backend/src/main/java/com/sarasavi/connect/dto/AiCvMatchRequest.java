package com.sarasavi.connect.dto;

import jakarta.validation.constraints.NotNull;

public class AiCvMatchRequest {

    @NotNull(message = "Internship ID is required")
    private Long internshipId;

    private Long cvDocumentId;

    @NotNull(message = "Explicit student consent is required to process CV with AI")
    private Boolean studentConsentGiven;

    public AiCvMatchRequest() {}

    public Long getInternshipId() { return internshipId; }
    public void setInternshipId(Long internshipId) { this.internshipId = internshipId; }

    public Long getCvDocumentId() { return cvDocumentId; }
    public void setCvDocumentId(Long cvDocumentId) { this.cvDocumentId = cvDocumentId; }

    public Boolean getStudentConsentGiven() { return studentConsentGiven; }
    public void setStudentConsentGiven(Boolean studentConsentGiven) { this.studentConsentGiven = studentConsentGiven; }
}

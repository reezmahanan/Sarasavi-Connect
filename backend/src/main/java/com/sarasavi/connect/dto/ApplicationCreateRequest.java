package com.sarasavi.connect.dto;

import jakarta.validation.constraints.NotNull;

public class ApplicationCreateRequest {

    @NotNull(message = "Internship ID is required")
    private Long internshipId;

    private String coverNote;
    private Long cvDocumentId;

    public ApplicationCreateRequest() {}

    public Long getInternshipId() { return internshipId; }
    public void setInternshipId(Long internshipId) { this.internshipId = internshipId; }

    public String getCoverNote() { return coverNote; }
    public void setCoverNote(String coverNote) { this.coverNote = coverNote; }

    public Long getCvDocumentId() { return cvDocumentId; }
    public void setCvDocumentId(Long cvDocumentId) { this.cvDocumentId = cvDocumentId; }
}

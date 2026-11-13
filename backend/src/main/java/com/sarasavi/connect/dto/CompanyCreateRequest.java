package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.RecognitionStatus;
import jakarta.validation.constraints.NotBlank;

public class CompanyCreateRequest {

    @NotBlank(message = "Company name is required")
    private String name;

    private String industry;
    private String description;
    private String location;
    private String district;
    private String website;
    private RecognitionStatus recognitionStatus = RecognitionStatus.UNKNOWN;
    private String verificationNotes;

    public CompanyCreateRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getIndustry() { return industry; }
    public void setIndustry(String industry) { this.industry = industry; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }

    public RecognitionStatus getRecognitionStatus() { return recognitionStatus; }
    public void setRecognitionStatus(RecognitionStatus recognitionStatus) { this.recognitionStatus = recognitionStatus; }

    public String getVerificationNotes() { return verificationNotes; }
    public void setVerificationNotes(String verificationNotes) { this.verificationNotes = verificationNotes; }
}

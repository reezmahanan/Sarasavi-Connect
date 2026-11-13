package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.Company;
import com.sarasavi.connect.model.RecognitionStatus;

import java.time.LocalDateTime;

public class CompanyDto {
    private Long id;
    private String name;
    private String industry;
    private String description;
    private String location;
    private String district;
    private String website;
    private RecognitionStatus recognitionStatus;
    private String verificationNotes;
    private LocalDateTime verifiedAt;
    private LocalDateTime createdAt;

    public CompanyDto() {}

    public static CompanyDto fromEntity(Company company) {
        CompanyDto dto = new CompanyDto();
        dto.setId(company.getId());
        dto.setName(company.getName());
        dto.setIndustry(company.getIndustry());
        dto.setDescription(company.getDescription());
        dto.setLocation(company.getLocation());
        dto.setDistrict(company.getDistrict());
        dto.setWebsite(company.getWebsite());
        dto.setRecognitionStatus(company.getRecognitionStatus());
        dto.setVerificationNotes(company.getVerificationNotes());
        dto.setVerifiedAt(company.getVerifiedAt());
        dto.setCreatedAt(company.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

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

    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

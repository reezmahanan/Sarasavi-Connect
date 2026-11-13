package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.Internship;
import com.sarasavi.connect.model.InternshipStatus;
import com.sarasavi.connect.model.WorkArrangement;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class InternshipDto {
    private Long id;
    private Long companyId;
    private String companyName;
    private String companyDistrict;
    private String companyRecognitionStatus;
    private String title;
    private String description;
    private String requiredSkills;
    private String location;
    private WorkArrangement workArrangement;
    private Integer durationWeeks;
    private BigDecimal stipendMonthly;
    private LocalDate deadline;
    private Integer availablePositions;
    private InternshipStatus status;
    private LocalDateTime createdAt;

    public InternshipDto() {}

    public static InternshipDto fromEntity(Internship internship) {
        InternshipDto dto = new InternshipDto();
        dto.setId(internship.getId());
        if (internship.getCompany() != null) {
            dto.setCompanyId(internship.getCompany().getId());
            dto.setCompanyName(internship.getCompany().getName());
            dto.setCompanyDistrict(internship.getCompany().getDistrict());
            dto.setCompanyRecognitionStatus(internship.getCompany().getRecognitionStatus().name());
        }
        dto.setTitle(internship.getTitle());
        dto.setDescription(internship.getDescription());
        dto.setRequiredSkills(internship.getRequiredSkills());
        dto.setLocation(internship.getLocation());
        dto.setWorkArrangement(internship.getWorkArrangement());
        dto.setDurationWeeks(internship.getDurationWeeks());
        dto.setStipendMonthly(internship.getStipendMonthly());
        dto.setDeadline(internship.getDeadline());
        dto.setAvailablePositions(internship.getAvailablePositions());
        dto.setStatus(internship.getStatus());
        dto.setCreatedAt(internship.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getCompanyId() { return companyId; }
    public void setCompanyId(Long companyId) { this.companyId = companyId; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getCompanyDistrict() { return companyDistrict; }
    public void setCompanyDistrict(String companyDistrict) { this.companyDistrict = companyDistrict; }

    public String getCompanyRecognitionStatus() { return companyRecognitionStatus; }
    public void setCompanyRecognitionStatus(String companyRecognitionStatus) { this.companyRecognitionStatus = companyRecognitionStatus; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(String requiredSkills) { this.requiredSkills = requiredSkills; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public WorkArrangement getWorkArrangement() { return workArrangement; }
    public void setWorkArrangement(WorkArrangement workArrangement) { this.workArrangement = workArrangement; }

    public Integer getDurationWeeks() { return durationWeeks; }
    public void setDurationWeeks(Integer durationWeeks) { this.durationWeeks = durationWeeks; }

    public BigDecimal getStipendMonthly() { return stipendMonthly; }
    public void setStipendMonthly(BigDecimal stipendMonthly) { this.stipendMonthly = stipendMonthly; }

    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }

    public Integer getAvailablePositions() { return availablePositions; }
    public void setAvailablePositions(Integer availablePositions) { this.availablePositions = availablePositions; }

    public InternshipStatus getStatus() { return status; }
    public void setStatus(InternshipStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

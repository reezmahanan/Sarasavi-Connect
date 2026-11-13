package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.WorkArrangement;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public class InternshipCreateRequest {

    private Long companyId; // If admin, can specify; if supervisor, inferred from user

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    private String requiredSkills;
    private String location;

    @NotNull(message = "Work arrangement is required")
    private WorkArrangement workArrangement;

    private Integer durationWeeks = 24;
    private BigDecimal stipendMonthly;

    @NotNull(message = "Application deadline is required")
    private LocalDate deadline;

    private Integer availablePositions = 1;

    public InternshipCreateRequest() {}

    public Long getCompanyId() { return companyId; }
    public void setCompanyId(Long companyId) { this.companyId = companyId; }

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
}

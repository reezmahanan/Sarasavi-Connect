package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.WorkArrangement;

import java.time.LocalDate;

public class StudentProfileUpdateRequest {
    private String fullName;
    private String phone;
    private String nic;
    private String institute;
    private String program;
    private String studyYear;
    private String district;
    private String province;
    private String preferredRole;
    private WorkArrangement workArrangementPreference;
    private LocalDate availableDate;
    private Integer requiredDurationWeeks;
    private String skills;
    private String portfolioLinks;
    private Long cvDocumentId;

    public StudentProfileUpdateRequest() {}

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getNic() { return nic; }
    public void setNic(String nic) { this.nic = nic; }

    public String getInstitute() { return institute; }
    public void setInstitute(String institute) { this.institute = institute; }

    public String getProgram() { return program; }
    public void setProgram(String program) { this.program = program; }

    public String getStudyYear() { return studyYear; }
    public void setStudyYear(String studyYear) { this.studyYear = studyYear; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getProvince() { return province; }
    public void setProvince(String province) { this.province = province; }

    public String getPreferredRole() { return preferredRole; }
    public void setPreferredRole(String preferredRole) { this.preferredRole = preferredRole; }

    public WorkArrangement getWorkArrangementPreference() { return workArrangementPreference; }
    public void setWorkArrangementPreference(WorkArrangement workArrangementPreference) { this.workArrangementPreference = workArrangementPreference; }

    public LocalDate getAvailableDate() { return availableDate; }
    public void setAvailableDate(LocalDate availableDate) { this.availableDate = availableDate; }

    public Integer getRequiredDurationWeeks() { return requiredDurationWeeks; }
    public void setRequiredDurationWeeks(Integer requiredDurationWeeks) { this.requiredDurationWeeks = requiredDurationWeeks; }

    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }

    public String getPortfolioLinks() { return portfolioLinks; }
    public void setPortfolioLinks(String portfolioLinks) { this.portfolioLinks = portfolioLinks; }

    public Long getCvDocumentId() { return cvDocumentId; }
    public void setCvDocumentId(Long cvDocumentId) { this.cvDocumentId = cvDocumentId; }
}

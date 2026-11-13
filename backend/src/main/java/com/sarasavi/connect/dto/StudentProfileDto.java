package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.StudentProfile;
import com.sarasavi.connect.model.WorkArrangement;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class StudentProfileDto {
    private Long id;
    private Long userId;
    private String studentId;
    private String fullName;
    private String email;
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
    private String cvOriginalFilename;
    private boolean profileCompleted;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public StudentProfileDto() {}

    public static StudentProfileDto fromEntity(StudentProfile profile) {
        StudentProfileDto dto = new StudentProfileDto();
        dto.setId(profile.getId());
        dto.setUserId(profile.getUser() != null ? profile.getUser().getId() : null);
        dto.setStudentId(profile.getStudentId());
        dto.setFullName(profile.getFullName());
        dto.setEmail(profile.getEmail());
        dto.setPhone(profile.getPhone());
        dto.setNic(profile.getNic());
        dto.setInstitute(profile.getInstitute());
        dto.setProgram(profile.getProgram());
        dto.setStudyYear(profile.getStudyYear());
        dto.setDistrict(profile.getDistrict());
        dto.setProvince(profile.getProvince());
        dto.setPreferredRole(profile.getPreferredRole());
        dto.setWorkArrangementPreference(profile.getWorkArrangementPreference());
        dto.setAvailableDate(profile.getAvailableDate());
        dto.setRequiredDurationWeeks(profile.getRequiredDurationWeeks());
        dto.setSkills(profile.getSkills());
        dto.setPortfolioLinks(profile.getPortfolioLinks());
        if (profile.getCvDocument() != null) {
            dto.setCvDocumentId(profile.getCvDocument().getId());
            dto.setCvOriginalFilename(profile.getCvDocument().getOriginalFilename());
        }
        dto.setProfileCompleted(profile.isProfileCompleted());
        dto.setCreatedAt(profile.getCreatedAt());
        dto.setUpdatedAt(profile.getUpdatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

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

    public String getCvOriginalFilename() { return cvOriginalFilename; }
    public void setCvOriginalFilename(String cvOriginalFilename) { this.cvOriginalFilename = cvOriginalFilename; }

    public boolean isProfileCompleted() { return profileCompleted; }
    public void setProfileCompleted(boolean profileCompleted) { this.profileCompleted = profileCompleted; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

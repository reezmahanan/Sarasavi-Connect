package com.sarasavi.connect.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_profiles")
public class StudentProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "student_id", nullable = false, unique = true, length = 50)
    private String studentId;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(length = 50)
    private String phone;

    @Column(length = 50)
    private String nic;

    @Column(length = 150)
    private String institute;

    @Column(length = 150)
    private String program;

    @Column(name = "study_year", length = 50)
    private String studyYear;

    @Column(length = 50)
    private String district;

    @Column(length = 50)
    private String province;

    @Column(name = "preferred_role", length = 100)
    private String preferredRole;

    @Enumerated(EnumType.STRING)
    @Column(name = "work_arrangement_pref", length = 50)
    private WorkArrangement workArrangementPreference = WorkArrangement.HYBRID;

    @Column(name = "available_date")
    private LocalDate availableDate;

    @Column(name = "required_duration_weeks")
    private Integer requiredDurationWeeks = 24;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Column(name = "portfolio_links", columnDefinition = "TEXT")
    private String portfolioLinks;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cv_document_id")
    private UploadedDocument cvDocument;

    @Column(name = "profile_completed", nullable = false)
    private boolean profileCompleted = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public StudentProfile() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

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

    public UploadedDocument getCvDocument() { return cvDocument; }
    public void setCvDocument(UploadedDocument cvDocument) { this.cvDocument = cvDocument; }

    public boolean isProfileCompleted() { return profileCompleted; }
    public void setProfileCompleted(boolean profileCompleted) { this.profileCompleted = profileCompleted; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

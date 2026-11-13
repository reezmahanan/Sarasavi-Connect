package com.sarasavi.connect.service;

import com.sarasavi.connect.dto.StudentProfileDto;
import com.sarasavi.connect.dto.StudentProfileUpdateRequest;
import com.sarasavi.connect.exception.ForbiddenException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.Role;
import com.sarasavi.connect.model.StudentProfile;
import com.sarasavi.connect.model.UploadedDocument;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.repository.StudentProfileRepository;
import com.sarasavi.connect.repository.UploadedDocumentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentProfileService {

    private final StudentProfileRepository profileRepository;
    private final UploadedDocumentRepository documentRepository;
    private final AuditLogService auditLogService;

    public StudentProfileService(
            StudentProfileRepository profileRepository,
            UploadedDocumentRepository documentRepository,
            AuditLogService auditLogService) {
        this.profileRepository = profileRepository;
        this.documentRepository = documentRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public StudentProfileDto getProfileByUserId(Long userId) {
        StudentProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user ID: " + userId));
        return StudentProfileDto.fromEntity(profile);
    }

    @Transactional(readOnly = true)
    public StudentProfileDto getProfileById(Long profileId, User currentUser) {
        StudentProfile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found with ID: " + profileId));

        // Authorization check: students can only view their own profile; coordinators/supervisors/admin can view
        if (currentUser.getRole() == Role.STUDENT && !profile.getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Students may only view their own profile");
        }

        return StudentProfileDto.fromEntity(profile);
    }

    @Transactional
    public StudentProfileDto updateProfile(Long profileId, StudentProfileUpdateRequest req, User currentUser) {
        StudentProfile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found with ID: " + profileId));

        // Only the student owner or ADMIN can edit the profile
        if (currentUser.getRole() != Role.ADMIN && !profile.getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("You are not authorized to edit this profile");
        }

        if (req.getFullName() != null) profile.setFullName(req.getFullName());
        if (req.getPhone() != null) profile.setPhone(req.getPhone());
        if (req.getNic() != null) profile.setNic(req.getNic());
        if (req.getInstitute() != null) profile.setInstitute(req.getInstitute());
        if (req.getProgram() != null) profile.setProgram(req.getProgram());
        if (req.getStudyYear() != null) profile.setStudyYear(req.getStudyYear());
        if (req.getDistrict() != null) profile.setDistrict(req.getDistrict());
        if (req.getProvince() != null) profile.setProvince(req.getProvince());
        if (req.getPreferredRole() != null) profile.setPreferredRole(req.getPreferredRole());
        if (req.getWorkArrangementPreference() != null) profile.setWorkArrangementPreference(req.getWorkArrangementPreference());
        if (req.getAvailableDate() != null) profile.setAvailableDate(req.getAvailableDate());
        if (req.getRequiredDurationWeeks() != null) profile.setRequiredDurationWeeks(req.getRequiredDurationWeeks());
        if (req.getSkills() != null) profile.setSkills(req.getSkills());
        if (req.getPortfolioLinks() != null) profile.setPortfolioLinks(req.getPortfolioLinks());

        if (req.getCvDocumentId() != null) {
            UploadedDocument doc = documentRepository.findById(req.getCvDocumentId())
                    .orElseThrow(() -> new ResourceNotFoundException("CV document not found with ID: " + req.getCvDocumentId()));
            profile.setCvDocument(doc);
        }

        // Mark as completed if core fields are present
        boolean completed = profile.getFullName() != null && !profile.getFullName().isBlank() &&
                profile.getProgram() != null && !profile.getProgram().isBlank() &&
                profile.getSkills() != null && !profile.getSkills().isBlank();
        profile.setProfileCompleted(completed);

        profile = profileRepository.save(profile);
        auditLogService.log(currentUser, "UPDATE_PROFILE", "StudentProfile", profile.getId(), "Student profile updated", null);

        return StudentProfileDto.fromEntity(profile);
    }

    @Transactional
    public StudentProfileDto attachCvDocument(Long profileId, Long documentId, User currentUser) {
        StudentProfile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        if (!profile.getUser().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Cannot attach CV to another user's profile");
        }

        UploadedDocument doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        profile.setCvDocument(doc);
        profile = profileRepository.save(profile);

        return StudentProfileDto.fromEntity(profile);
    }

    @Transactional(readOnly = true)
    public Page<StudentProfileDto> searchStudents(String query, String district, String program, int page, int size) {
        return profileRepository.searchStudents(query, district, program, PageRequest.of(page, size))
                .map(StudentProfileDto::fromEntity);
    }
}

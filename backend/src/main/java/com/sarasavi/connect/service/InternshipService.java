package com.sarasavi.connect.service;

import com.sarasavi.connect.dto.InternshipCreateRequest;
import com.sarasavi.connect.dto.InternshipDto;
import com.sarasavi.connect.exception.ForbiddenException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.*;
import com.sarasavi.connect.repository.CompanyRepository;
import com.sarasavi.connect.repository.InternshipRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InternshipService {

    private final InternshipRepository internshipRepository;
    private final CompanyRepository companyRepository;
    private final AuditLogService auditLogService;

    public InternshipService(
            InternshipRepository internshipRepository,
            CompanyRepository companyRepository,
            AuditLogService auditLogService) {
        this.internshipRepository = internshipRepository;
        this.companyRepository = companyRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public Page<InternshipDto> searchInternships(String query, WorkArrangement arrangement, InternshipStatus status, Long companyId, int page, int size) {
        return internshipRepository.searchInternships(query, arrangement, status, companyId, PageRequest.of(page, size))
                .map(InternshipDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public InternshipDto getInternshipById(Long id) {
        Internship internship = internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship listing not found with ID: " + id));
        return InternshipDto.fromEntity(internship);
    }

    @Transactional
    public InternshipDto createInternship(InternshipCreateRequest req, User currentUser) {
        Long targetCompanyId = req.getCompanyId();

        if (currentUser.getRole() == Role.COMPANY_SUPERVISOR) {
            if (currentUser.getCompanyId() == null) {
                throw new ForbiddenException("Company supervisor is not assigned to any registered company");
            }
            targetCompanyId = currentUser.getCompanyId();
        } else if (currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.COORDINATOR) {
            throw new ForbiddenException("Only company supervisors, coordinators, or administrators can create internship listings");
        }

        if (targetCompanyId == null) {
            throw new ResourceNotFoundException("Target company ID is required");
        }

        final Long finalCompanyId = targetCompanyId;
        Company company = companyRepository.findById(finalCompanyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found with ID: " + finalCompanyId));

        Internship internship = new Internship();
        internship.setCompany(company);
        internship.setTitle(req.getTitle());
        internship.setDescription(req.getDescription());
        internship.setRequiredSkills(req.getRequiredSkills());
        internship.setLocation(req.getLocation());
        internship.setWorkArrangement(req.getWorkArrangement());
        internship.setDurationWeeks(req.getDurationWeeks() != null ? req.getDurationWeeks() : 24);
        internship.setStipendMonthly(req.getStipendMonthly());
        internship.setDeadline(req.getDeadline());
        internship.setAvailablePositions(req.getAvailablePositions() != null ? req.getAvailablePositions() : 1);
        internship.setStatus(InternshipStatus.OPEN);

        internship = internshipRepository.save(internship);
        auditLogService.log(currentUser, "CREATE_INTERNSHIP", "Internship", internship.getId(), "Created internship: " + internship.getTitle(), null);

        return InternshipDto.fromEntity(internship);
    }

    @Transactional
    public InternshipDto updateStatus(Long id, InternshipStatus status, User currentUser) {
        Internship internship = internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship listing not found"));

        if (currentUser.getRole() == Role.COMPANY_SUPERVISOR) {
            if (currentUser.getCompanyId() == null || !currentUser.getCompanyId().equals(internship.getCompany().getId())) {
                throw new ForbiddenException("Supervisors can only modify opportunities for their assigned company");
            }
        } else if (currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.COORDINATOR) {
            throw new ForbiddenException("Unauthorized to modify internship listing");
        }

        internship.setStatus(status);
        internship = internshipRepository.save(internship);

        auditLogService.log(currentUser, "UPDATE_INTERNSHIP_STATUS", "Internship", internship.getId(), "Status set to " + status, null);
        return InternshipDto.fromEntity(internship);
    }
}

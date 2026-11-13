package com.sarasavi.connect.service;

import com.sarasavi.connect.dto.CompanyCreateRequest;
import com.sarasavi.connect.dto.CompanyDto;
import com.sarasavi.connect.exception.ForbiddenException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.Company;
import com.sarasavi.connect.model.RecognitionStatus;
import com.sarasavi.connect.model.Role;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.repository.CompanyRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final AuditLogService auditLogService;

    public CompanyService(CompanyRepository companyRepository, AuditLogService auditLogService) {
        this.companyRepository = companyRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public Page<CompanyDto> searchCompanies(String query, String district, RecognitionStatus status, int page, int size) {
        return companyRepository.searchCompanies(query, district, status, PageRequest.of(page, size))
                .map(CompanyDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public CompanyDto getCompanyById(Long id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found with ID: " + id));
        return CompanyDto.fromEntity(company);
    }

    @Transactional
    public CompanyDto createCompany(CompanyCreateRequest req, User currentUser) {
        if (currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.COORDINATOR) {
            throw new ForbiddenException("Only coordinators or administrators can register new partner companies");
        }

        Company company = new Company();
        company.setName(req.getName());
        company.setIndustry(req.getIndustry());
        company.setDescription(req.getDescription());
        company.setLocation(req.getLocation());
        company.setDistrict(req.getDistrict());
        company.setWebsite(req.getWebsite());
        company.setRecognitionStatus(req.getRecognitionStatus() != null ? req.getRecognitionStatus() : RecognitionStatus.UNKNOWN);
        company.setVerificationNotes(req.getVerificationNotes());
        if (company.getRecognitionStatus() == RecognitionStatus.VERIFIED) {
            company.setVerifiedAt(LocalDateTime.now());
        }

        company = companyRepository.save(company);
        auditLogService.log(currentUser, "CREATE_COMPANY", "Company", company.getId(), "Created partner company: " + company.getName(), null);

        return CompanyDto.fromEntity(company);
    }

    @Transactional
    public CompanyDto updateRecognition(Long id, RecognitionStatus status, String notes, User currentUser) {
        if (currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.COORDINATOR) {
            throw new ForbiddenException("Only coordinators or administrators can update training recognition status");
        }

        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        company.setRecognitionStatus(status);
        company.setVerificationNotes(notes);
        if (status == RecognitionStatus.VERIFIED) {
            company.setVerifiedAt(LocalDateTime.now());
        } else {
            company.setVerifiedAt(null);
        }

        company = companyRepository.save(company);
        auditLogService.log(currentUser, "VERIFY_COMPANY", "Company", company.getId(), "Updated recognition to " + status, null);

        return CompanyDto.fromEntity(company);
    }
}

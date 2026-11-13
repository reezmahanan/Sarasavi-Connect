package com.sarasavi.connect.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sarasavi.connect.dto.AiCvMatchRequest;
import com.sarasavi.connect.dto.AiCvMatchResultDto;
import com.sarasavi.connect.dto.AiDiaryDraftRequest;
import com.sarasavi.connect.dto.AiDiaryDraftResultDto;
import com.sarasavi.connect.exception.BadRequestException;
import com.sarasavi.connect.exception.ForbiddenException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.*;
import com.sarasavi.connect.repository.*;
import com.sarasavi.connect.service.ai.GeminiService;
import com.sarasavi.connect.service.ai.PiiRedactionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AiService {

    private final GeminiService geminiService;
    private final PiiRedactionService piiRedactionService;
    private final DocumentService documentService;
    private final InternshipRepository internshipRepository;
    private final StudentProfileRepository profileRepository;
    private final UploadedDocumentRepository documentRepository;
    private final PlacementRepository placementRepository;
    private final AiAnalysisRepository aiAnalysisRepository;
    private final ObjectMapper objectMapper;
    private final AuditLogService auditLogService;

    public AiService(
            GeminiService geminiService,
            PiiRedactionService piiRedactionService,
            DocumentService documentService,
            InternshipRepository internshipRepository,
            StudentProfileRepository profileRepository,
            UploadedDocumentRepository documentRepository,
            PlacementRepository placementRepository,
            AiAnalysisRepository aiAnalysisRepository,
            ObjectMapper objectMapper,
            AuditLogService auditLogService) {
        this.geminiService = geminiService;
        this.piiRedactionService = piiRedactionService;
        this.documentService = documentService;
        this.internshipRepository = internshipRepository;
        this.profileRepository = profileRepository;
        this.documentRepository = documentRepository;
        this.placementRepository = placementRepository;
        this.aiAnalysisRepository = aiAnalysisRepository;
        this.objectMapper = objectMapper;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public String previewRedactedCv(Long documentId, User currentUser) {
        if (currentUser.getRole() != Role.STUDENT) {
            throw new ForbiddenException("Only students can preview their sanitized CV for AI processing");
        }

        UploadedDocument doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("CV document not found with ID: " + documentId));

        if (!doc.getUploadedBy().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Cannot access another student's CV");
        }

        String rawText = documentService.extractText(documentId, currentUser);
        return piiRedactionService.redactPii(rawText);
    }

    @Transactional
    public AiCvMatchResultDto analyzeCvMatch(AiCvMatchRequest req, User currentUser) {
        if (currentUser.getRole() != Role.STUDENT) {
            throw new ForbiddenException("Only students can request CV-Internship Match Analysis");
        }

        if (req.getStudentConsentGiven() == null || !req.getStudentConsentGiven()) {
            throw new BadRequestException("Explicit student consent is required to process CV with AI services");
        }

        StudentProfile profile = profileRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new BadRequestException("Student profile not found. Please complete your profile first."));

        Internship internship = internshipRepository.findById(req.getInternshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship listing not found"));

        Long initialDocId = req.getCvDocumentId();
        if (initialDocId == null) {
            if (profile.getCvDocument() != null) {
                initialDocId = profile.getCvDocument().getId();
            } else {
                throw new BadRequestException("No CV document uploaded. Please upload a PDF or DOCX CV first.");
            }
        }
        final Long docId = initialDocId;

        UploadedDocument doc = documentRepository.findById(docId)
                .orElseThrow(() -> new ResourceNotFoundException("CV document not found with ID: " + docId));

        // Extract raw text
        String rawText = documentService.extractText(docId, currentUser);

        // Sanitize and redact PII (phone, email, NIC, addresses)
        String sanitizedText = piiRedactionService.redactPii(rawText);

        // Run analysis via Gemini service (Live or explicitly labelled Mock)
        AiCvMatchResultDto result = geminiService.analyzeCvMatch(sanitizedText, internship);

        // Save analysis record in user history
        try {
            AiAnalysis analysis = new AiAnalysis();
            analysis.setUser(currentUser);
            analysis.setInternship(internship);
            analysis.setCvDocument(doc);
            analysis.setAnalysisType(AnalysisType.CV_MATCH);
            analysis.setMatchedSkillsJson(objectMapper.writeValueAsString(result.getMatchedSkills()));
            analysis.setMissingSkillsJson(objectMapper.writeValueAsString(result.getMissingSkills()));
            analysis.setRelevantProjectsJson(objectMapper.writeValueAsString(result.getRelevantProjectsAndExperience()));
            analysis.setSuggestedImprovementsJson(objectMapper.writeValueAsString(result.getSuggestedImprovements()));
            analysis.setLearningTasksJson(objectMapper.writeValueAsString(result.getLearningTasks()));
            analysis.setLimitationsJson(objectMapper.writeValueAsString(result.getLimitations()));
            analysis.setModelUsed(result.getModelUsed());
            analysis.setMock(result.isMock());

            analysis = aiAnalysisRepository.save(analysis);
            result.setAnalysisId(analysis.getId());
        } catch (Exception e) {
            // Non-fatal if history persistence fails
        }

        auditLogService.log(currentUser, "AI_CV_MATCH", "AiAnalysis", result.getAnalysisId(), "Executed CV match analysis for " + internship.getTitle(), null);

        return result;
    }

    @Transactional
    public AiDiaryDraftResultDto draftWeeklyDiary(AiDiaryDraftRequest req, User currentUser) {
        if (currentUser.getRole() != Role.STUDENT) {
            throw new ForbiddenException("Only students can request AI weekly diary drafting");
        }

        Placement placement = placementRepository.findById(req.getPlacementId())
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found with ID: " + req.getPlacementId()));

        if (!placement.getStudent().getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Cannot draft diary for another student's placement");
        }

        if (req.getRawNotes() == null || req.getRawNotes().isBlank()) {
            throw new BadRequestException("Please enter your actual task notes from the week to draft the diary");
        }

        AiDiaryDraftResultDto draft = geminiService.draftWeeklyDiary(req.getRawNotes(), req.getWeekNumber());

        auditLogService.log(currentUser, "AI_DIARY_DRAFT", "TrainingDiary", null, "Generated weekly diary draft for Week " + req.getWeekNumber(), null);

        return draft;
    }

    @Transactional(readOnly = true)
    public List<AiCvMatchResultDto> getStudentAnalysisHistory(User currentUser) {
        return aiAnalysisRepository.findByUserIdAndAnalysisTypeOrderByCreatedAtDesc(currentUser.getId(), AnalysisType.CV_MATCH)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteAnalysis(Long analysisId, User currentUser) {
        AiAnalysis analysis = aiAnalysisRepository.findById(analysisId)
                .orElseThrow(() -> new ResourceNotFoundException("Analysis record not found"));

        if (!analysis.getUser().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Cannot delete another user's analysis record");
        }

        aiAnalysisRepository.delete(analysis);
        auditLogService.log(currentUser, "DELETE_AI_ANALYSIS", "AiAnalysis", analysisId, "Deleted AI analysis record", null);
    }

    @Transactional
    public void clearAllAnalyses(User currentUser) {
        aiAnalysisRepository.deleteByUserId(currentUser.getId());
        auditLogService.log(currentUser, "CLEAR_AI_ANALYSES", "AiAnalysis", null, "Cleared all saved AI analyses", null);
    }

    private AiCvMatchResultDto mapToDto(AiAnalysis entity) {
        AiCvMatchResultDto dto = new AiCvMatchResultDto();
        dto.setAnalysisId(entity.getId());
        if (entity.getInternship() != null) {
            dto.setInternshipId(entity.getInternship().getId());
            dto.setInternshipTitle(entity.getInternship().getTitle());
        }
        dto.setModelUsed(entity.getModelUsed());
        dto.setMock(entity.isMock());
        dto.setProviderLabel(entity.isMock() ? "Mock AI Provider" : "Google Gemini API");
        dto.setTimestamp(entity.getCreatedAt());

        try {
            if (entity.getMatchedSkillsJson() != null) {
                dto.setMatchedSkills(objectMapper.readValue(entity.getMatchedSkillsJson(), new TypeReference<>() {}));
            }
            if (entity.getMissingSkillsJson() != null) {
                dto.setMissingSkills(objectMapper.readValue(entity.getMissingSkillsJson(), new TypeReference<>() {}));
            }
            if (entity.getRelevantProjectsJson() != null) {
                dto.setRelevantProjectsAndExperience(objectMapper.readValue(entity.getRelevantProjectsJson(), new TypeReference<>() {}));
            }
            if (entity.getSuggestedImprovementsJson() != null) {
                dto.setSuggestedImprovements(objectMapper.readValue(entity.getSuggestedImprovementsJson(), new TypeReference<>() {}));
            }
            if (entity.getLearningTasksJson() != null) {
                dto.setLearningTasks(objectMapper.readValue(entity.getLearningTasksJson(), new TypeReference<>() {}));
            }
            if (entity.getLimitationsJson() != null) {
                dto.setLimitations(objectMapper.readValue(entity.getLimitationsJson(), new TypeReference<>() {}));
            }
        } catch (Exception e) {
            // Ignore deserialization error for older records
        }

        return dto;
    }
}

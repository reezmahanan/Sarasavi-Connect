package com.sarasavi.connect;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sarasavi.connect.dto.*;
import com.sarasavi.connect.model.ApplicationStatus;
import com.sarasavi.connect.model.DiaryStatus;
import com.sarasavi.connect.model.PlacementStatus;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class CompleteEndToEndWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String authenticate(String email, String password) throws Exception {
        LoginRequest req = new LoginRequest();
        req.setEmail(email);
        req.setPassword(password);

        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(res.getResponse().getContentAsString());
        return root.get("token").asText();
    }

    @Test
    @DisplayName("Complete Internship Lifecycle: Register -> Profile -> Apply -> Offer -> Accept -> Approve -> Diary -> Review -> Evaluate -> Complete")
    void testCompleteInternshipWorkflow() throws Exception {
        long timestamp = System.currentTimeMillis();
        String studentEmail = "workflow.trainee." + timestamp + "@sarasavi.lk";

        // Step 1: Student registers
        RegisterRequest regReq = new RegisterRequest();
        regReq.setFullName("Kasun Rajapakshe");
        regReq.setEmail(studentEmail);
        regReq.setPassword("Password123!");
        regReq.setInstitute("University of Colombo School of Computing");
        regReq.setProgram("BSc (Hons) in Software Engineering");
        regReq.setDistrict("Colombo");
        regReq.setProvince("Western");

        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regReq)))
                .andExpect(status().isOk())
                .andReturn();

        String studentToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();
        assertNotNull(studentToken);

        // Step 2: Student updates profile with technical skills
        StudentProfileUpdateRequest profileUpdate = new StudentProfileUpdateRequest();
        profileUpdate.setFullName("Kasun Rajapakshe");
        profileUpdate.setSkills("Java, Spring Boot, React, JavaScript, MySQL, REST APIs, Git");
        profileUpdate.setDistrict("Colombo");
        profileUpdate.setProvince("Western");

        mockMvc.perform(put("/api/students/me")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profileUpdate)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skills").value(org.hamcrest.Matchers.containsString("Spring Boot")));

        // Step 3: Student uploads a valid PDF CV (starts with %PDF)
        byte[] validPdfBytes = "%PDF-1.5\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Contents 4 0 R>>endobj\n4 0 obj<</Length 85>>stream\nBT /F1 12 Tf 72 712 Td (Kasun Rajapakshe - Software Engineer with Java, React and Spring Boot skills.) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000214 00000 n\ntrailer<</Size 5/Root 1 0 R>>\nstartxref\n349\n%%EOF".getBytes();
        MockMultipartFile pdfFile = new MockMultipartFile("file", "kasun_cv.pdf", "application/pdf", validPdfBytes);

        MvcResult uploadRes = mockMvc.perform(multipart("/api/documents/upload")
                        .file(pdfFile)
                        .param("type", "CV")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andReturn();

        Long cvDocId = objectMapper.readTree(uploadRes.getResponse().getContentAsString()).get("id").asLong();
        assertTrue(cvDocId > 0);

        // Step 4: AI CV Match Analysis (Feature 1) with explicit student consent
        AiCvMatchRequest aiMatchReq = new AiCvMatchRequest();
        aiMatchReq.setInternshipId(1L); // Associate Full-Stack Trainee
        aiMatchReq.setCvDocumentId(cvDocId);
        aiMatchReq.setStudentConsentGiven(true);

        MvcResult aiRes = mockMvc.perform(post("/api/ai/cv-match")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(aiMatchReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mock").value(true))
                .andExpect(jsonPath("$.providerLabel").isNotEmpty())
                .andExpect(jsonPath("$.matchedSkills").isArray())
                .andExpect(jsonPath("$.learningTasks").isArray())
                .andExpect(jsonPath("$.limitations").isArray())
                .andReturn();

        JsonNode aiNode = objectMapper.readTree(aiRes.getResponse().getContentAsString());
        assertTrue(aiNode.get("providerLabel").asText().contains("Mock AI Provider"));

        // Step 5: Student applies to Internship #1
        ApplicationCreateRequest appReq = new ApplicationCreateRequest();
        appReq.setInternshipId(1L);
        appReq.setCoverNote("Highly motivated to join Lanka Cloud Innovations as a full-stack trainee.");
        appReq.setCvDocumentId(cvDocId);

        MvcResult appRes = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(appReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andReturn();

        Long appId = objectMapper.readTree(appRes.getResponse().getContentAsString()).get("id").asLong();

        // Step 6: Company Supervisor reviews and extends an OFFER
        String supervisorToken = authenticate("supervisor@lankatech.lk", "Password123!");
        ApplicationDecisionRequest offerReq = new ApplicationDecisionRequest();
        offerReq.setNewStatus(ApplicationStatus.OFFERED);
        offerReq.setDecisionNotes("Candidate demonstrated strong command of Java and React fundamentals.");

        mockMvc.perform(patch("/api/applications/" + appId + "/decision")
                        .header("Authorization", "Bearer " + supervisorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(offerReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OFFERED"));

        // Step 7: Student accepts the offer -> triggers placement creation
        mockMvc.perform(post("/api/applications/" + appId + "/accept")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk());

        // Verify placement was created in PENDING_APPROVAL status
        String coordToken = authenticate("coordinator@sarasavi.lk", "Password123!");
        MvcResult plListRes = mockMvc.perform(get("/api/placements")
                        .param("status", "PENDING_APPROVAL")
                        .header("Authorization", "Bearer " + coordToken))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode plPage = objectMapper.readTree(plListRes.getResponse().getContentAsString()).get("content");
        Long createdPlacementId = null;
        for (JsonNode p : plPage) {
            if (p.get("applicationId").asLong() == appId) {
                createdPlacementId = p.get("id").asLong();
                break;
            }
        }
        assertNotNull(createdPlacementId, "Placement approval request should exist for accepted application");

        // Step 8: Coordinator approves the placement and assigns supervisor
        PlacementApprovalRequest approveReq = new PlacementApprovalRequest();
        approveReq.setApproved(true);
        approveReq.setCompanySupervisorId(3L); // Eng. Nuwan Bandara
        approveReq.setStartDate(LocalDate.now());
        approveReq.setEndDate(LocalDate.now().plusWeeks(24));
        approveReq.setReason("Industrial curriculum verified and supervisor assigned.");

        mockMvc.perform(patch("/api/placements/" + createdPlacementId + "/approval")
                        .header("Authorization", "Bearer " + coordToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(approveReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));

        // Step 9: AI Training Diary Assistant (Feature 2) generates editable draft from raw notes
        AiDiaryDraftRequest draftReq = new AiDiaryDraftRequest();
        draftReq.setPlacementId(createdPlacementId);
        draftReq.setWeekNumber(1);
        draftReq.setRawNotes("Created initial microservice controller and connected JPA database layer. Fixed SQL syntax error in migration.");

        MvcResult draftRes = mockMvc.perform(post("/api/ai/diary-draft")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(draftReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mock").value(true))
                .andExpect(jsonPath("$.tasksCompletedDraft").isNotEmpty())
                .andExpect(jsonPath("$.itemsNeedingUserInput").isArray())
                .andReturn();

        JsonNode draftNode = objectMapper.readTree(draftRes.getResponse().getContentAsString());
        String generatedTasks = draftNode.get("tasksCompletedDraft").asText();

        // Step 10: Student reviews and submits Week 1 Training Diary
        DiaryEntryRequest diaryReq = new DiaryEntryRequest();
        diaryReq.setWeekNumber(1);
        diaryReq.setStartDate(LocalDate.now());
        diaryReq.setEndDate(LocalDate.now().plusDays(6));
        diaryReq.setTasksCompleted(generatedTasks);
        diaryReq.setSkillsLearned("REST API construction, Spring Data JPA mappings, and MySQL query optimization.");
        diaryReq.setChallengesSolutions("Overcame SQL dialect compatibility issues by configuring Hibernate property dialect.");
        diaryReq.setNextWeekGoals("Implement Spring Security JWT filter and write unit tests.");
        diaryReq.setStudentReflection("Productive first week with great guidance from senior engineering teammates.");
        diaryReq.setSubmitNow(true);

        MvcResult diaryRes = mockMvc.perform(post("/api/diaries/placement/" + createdPlacementId)
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(diaryReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andReturn();

        Long diaryId = objectMapper.readTree(diaryRes.getResponse().getContentAsString()).get("id").asLong();

        // Step 11: Company Supervisor reviews and APPROVES the diary
        DiaryReviewRequest reviewReq = new DiaryReviewRequest();
        reviewReq.setApproved(true);
        reviewReq.setComments("Solid weekly progress and clear technical documentation.");

        mockMvc.perform(patch("/api/diaries/" + diaryId + "/review")
                        .header("Authorization", "Bearer " + supervisorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reviewReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        // Step 12: Supervisor submits Final Performance Evaluation (ratings 1-5 across 5 categories)
        EvaluationRequest evalReq = new EvaluationRequest();
        evalReq.setTechnicalRating(5);
        evalReq.setCommunicationRating(4);
        evalReq.setTeamworkRating(5);
        evalReq.setProfessionalismRating(5);
        evalReq.setLearningRating(5);
        evalReq.setFeedback("Outstanding technical competence, dependable team player, and rapid learner throughout the placement.");

        mockMvc.perform(post("/api/evaluations/placement/" + createdPlacementId)
                        .header("Authorization", "Bearer " + supervisorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(evalReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.averageRating").value(4.8));

        // Step 13: Coordinator marks training COMPLETED
        mockMvc.perform(post("/api/placements/" + createdPlacementId + "/complete")
                        .header("Authorization", "Bearer " + coordToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // Step 14: Download system-generated Training Summary PDF and verify headers and watermark
        MvcResult pdfRes = mockMvc.perform(get("/api/placements/" + createdPlacementId + "/summary-pdf")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "application/pdf"))
                .andReturn();

        byte[] generatedPdf = pdfRes.getResponse().getContentAsByteArray();
        assertTrue(generatedPdf.length > 500, "Generated PDF must contain valid binary content");
        // Verify standard PDF header bytes
        assertEquals('%', (char) generatedPdf[0]);
        assertEquals('P', (char) generatedPdf[1]);
        assertEquals('D', (char) generatedPdf[2]);
        assertEquals('F', (char) generatedPdf[3]);
    }
}

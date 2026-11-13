package com.sarasavi.connect;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sarasavi.connect.dto.AiCvMatchRequest;
import com.sarasavi.connect.dto.ApplicationCreateRequest;
import com.sarasavi.connect.dto.LoginRequest;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class AiAndDocumentSecurityTests {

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
    @DisplayName("Upload rejects file with fake .pdf extension but invalid magic bytes")
    void testRejectFakePdfMagicBytes() throws Exception {
        String studentToken = authenticate("student@sarasavi.lk", "Password123!");
        byte[] fakeBytes = "This is not a real PDF file content".getBytes();
        MockMultipartFile fakeFile = new MockMultipartFile("file", "fake_resume.pdf", "application/pdf", fakeBytes);

        mockMvc.perform(multipart("/api/documents/upload")
                        .file(fakeFile)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("AI CV match analysis fails if explicit student consent is not given")
    void testAiMatchRequiresConsent() throws Exception {
        String studentToken = authenticate("student@sarasavi.lk", "Password123!");

        AiCvMatchRequest req = new AiCvMatchRequest();
        req.setInternshipId(1L);
        req.setStudentConsentGiven(false); // Explicitly false

        mockMvc.perform(post("/api/ai/cv-match")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Duplicate internship applications to the same opportunity are blocked")
    void testPreventDuplicateApplication() throws Exception {
        String studentToken = authenticate("student@sarasavi.lk", "Password123!");

        // Student Nimal Silva already has an application to Internship 1 (pre-seeded in DemoDataInitializer)
        ApplicationCreateRequest appReq = new ApplicationCreateRequest();
        appReq.setInternshipId(1L);
        appReq.setCoverNote("Second application attempt");

        mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(appReq)))
                .andExpect(status().isConflict());
    }
}

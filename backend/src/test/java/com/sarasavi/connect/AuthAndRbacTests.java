package com.sarasavi.connect;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sarasavi.connect.dto.LoginRequest;
import com.sarasavi.connect.dto.RegisterRequest;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class AuthAndRbacTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("Demo Student should authenticate successfully with valid credentials")
    void testStudentLoginSuccess() throws Exception {
        LoginRequest req = new LoginRequest();
        req.setEmail("student@sarasavi.lk");
        req.setPassword("Password123!");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonNode -> {
                    String token = jsonNode.getResponse().getContentAsString();
                    assert token.contains("token");
                    assert token.contains("STUDENT");
                });
    }

    @Test
    @DisplayName("Login with invalid password returns 401 Unauthorized")
    void testLoginInvalidPassword() throws Exception {
        LoginRequest req = new LoginRequest();
        req.setEmail("student@sarasavi.lk");
        req.setPassword("WrongPassword!");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Public student self-registration creates a STUDENT account")
    void testStudentPublicRegistration() throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Kavindu Dissanayake");
        req.setEmail("kavindu.test." + System.currentTimeMillis() + "@sarasavi.lk");
        req.setPassword("SecurePass123!");
        req.setInstitute("Faculty of Technology");
        req.setProgram("BSc (Hons) in Information Technology");
        req.setDistrict("Gampaha");
        req.setProvince("Western");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.role").value("STUDENT"));
    }

    @Test
    @DisplayName("Unauthenticated request to protected endpoint returns 403 or 401")
    void testProtectedEndpointRejection() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isForbidden());
    }
}

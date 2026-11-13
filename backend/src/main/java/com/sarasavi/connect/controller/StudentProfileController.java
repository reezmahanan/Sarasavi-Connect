package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.StudentProfileDto;
import com.sarasavi.connect.dto.StudentProfileUpdateRequest;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.service.AuthService;
import com.sarasavi.connect.service.StudentProfileService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students")
public class StudentProfileController {

    private final StudentProfileService profileService;
    private final AuthService authService;

    public StudentProfileController(StudentProfileService profileService, AuthService authService) {
        this.profileService = profileService;
        this.authService = authService;
    }

    @GetMapping("/me")
    public ResponseEntity<StudentProfileDto> getMyProfile() {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(profileService.getProfileByUserId(user.getId()));
    }

    @PutMapping("/me")
    public ResponseEntity<StudentProfileDto> updateMyProfile(@RequestBody StudentProfileUpdateRequest request) {
        User user = authService.getCurrentAuthenticatedUser();
        StudentProfileDto existing = profileService.getProfileByUserId(user.getId());
        return ResponseEntity.ok(profileService.updateProfile(existing.getId(), request, user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentProfileDto> getProfileById(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(profileService.getProfileById(id, user));
    }

    @GetMapping
    public ResponseEntity<Page<StudentProfileDto>> searchStudents(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String program,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(profileService.searchStudents(query, district, program, page, size));
    }
}

package com.sarasavi.connect.controller;

import com.sarasavi.connect.dto.AuditLogDto;
import com.sarasavi.connect.dto.UserDto;
import com.sarasavi.connect.exception.DuplicateResourceException;
import com.sarasavi.connect.model.Role;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.repository.UserRepository;
import com.sarasavi.connect.service.AuditLogService;
import com.sarasavi.connect.service.AuthService;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final AuthService authService;

    public AdminController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuditLogService auditLogService,
            AuthService authService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
        this.authService = authService;
    }

    public static class InviteUserRequest {
        @NotBlank public String fullName;
        @NotBlank @Email public String email;
        @NotBlank public String password;
        @NotBlank public String role; // COORDINATOR, COMPANY_SUPERVISOR, ADMIN
        public Long companyId;
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> listUsers(@RequestParam(required = false) Role role) {
        List<User> list = (role != null) ? userRepository.findByRole(role) : userRepository.findAll();
        return ResponseEntity.ok(list.stream().map(UserDto::fromEntity).collect(Collectors.toList()));
    }

    @PostMapping("/users/invite")
    public ResponseEntity<UserDto> invitePrivilegedUser(@RequestBody InviteUserRequest req) {
        User admin = authService.getCurrentAuthenticatedUser();

        if (userRepository.existsByEmail(req.email)) {
            throw new DuplicateResourceException("User already exists with email: " + req.email);
        }

        Role assignedRole = Role.valueOf(req.role);
        User user = new User(req.email, passwordEncoder.encode(req.password), req.fullName, assignedRole);
        if (assignedRole == Role.COMPANY_SUPERVISOR) {
            user.setCompanyId(req.companyId);
        }

        user = userRepository.save(user);
        auditLogService.log(admin, "INVITE_USER", "User", user.getId(), "Admin created privileged account for " + user.getEmail() + " (" + assignedRole + ")", null);

        return ResponseEntity.ok(UserDto.fromEntity(user));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<Page<AuditLogDto>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(auditLogService.getAuditLogs(page, size));
    }
}

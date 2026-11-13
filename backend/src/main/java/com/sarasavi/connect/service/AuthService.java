package com.sarasavi.connect.service;

import com.sarasavi.connect.dto.AuthResponse;
import com.sarasavi.connect.dto.LoginRequest;
import com.sarasavi.connect.dto.RegisterRequest;
import com.sarasavi.connect.dto.UserDto;
import com.sarasavi.connect.exception.BadRequestException;
import com.sarasavi.connect.exception.DuplicateResourceException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.Role;
import com.sarasavi.connect.model.StudentProfile;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.repository.StudentProfileRepository;
import com.sarasavi.connect.repository.UserRepository;
import com.sarasavi.connect.security.JwtUtil;
import com.sarasavi.connect.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final AuditLogService auditLogService;

    public AuthService(
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil,
            AuthenticationManager authenticationManager,
            AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
        this.auditLogService = auditLogService;
    }

    public AuthResponse login(LoginRequest request, String ipAddress) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtUtil.generateToken(principal);

        Long studentProfileId = null;
        if (principal.getRole() == Role.STUDENT) {
            Optional<StudentProfile> profileOpt = studentProfileRepository.findByUserId(principal.getId());
            if (profileOpt.isPresent()) {
                studentProfileId = profileOpt.get().getId();
            }
        }

        User user = userRepository.findById(principal.getId()).orElse(null);
        auditLogService.log(user, "LOGIN", "User", principal.getId(), "User logged in successfully", ipAddress);

        return new AuthResponse(
                token,
                principal.getId(),
                principal.getUsername(),
                principal.getFullName(),
                principal.getRole(),
                principal.getCompanyId(),
                studentProfileId
        );
    }

    @Transactional
    public AuthResponse registerStudent(RegisterRequest request, String ipAddress) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("An account already exists with email: " + request.getEmail());
        }

        // Generate student ID if not provided (e.g. SAR-2026-0001)
        String studentId = request.getStudentId();
        if (studentId == null || studentId.isBlank()) {
            long count = studentProfileRepository.count() + 1;
            studentId = String.format("SAR-%d-%04d", Year.now().getValue(), count);
        } else if (studentProfileRepository.existsByStudentId(studentId)) {
            throw new DuplicateResourceException("A student profile already exists with ID: " + studentId);
        }

        // Public registration creates STUDENT role ONLY
        User user = new User(
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                request.getFullName(),
                Role.STUDENT
        );
        user = userRepository.save(user);

        StudentProfile profile = new StudentProfile();
        profile.setUser(user);
        profile.setStudentId(studentId);
        profile.setFullName(request.getFullName());
        profile.setEmail(request.getEmail());
        profile.setPhone(request.getPhone());
        profile.setNic(request.getNic());
        profile.setInstitute(request.getInstitute() != null ? request.getInstitute() : "Higher Education Institute");
        profile.setProgram(request.getProgram() != null ? request.getProgram() : "Undergraduate Degree / Diploma");
        profile.setStudyYear(request.getStudyYear() != null ? request.getStudyYear() : "Year 3");
        profile.setDistrict(request.getDistrict() != null ? request.getDistrict() : "Colombo");
        profile.setProvince(request.getProvince() != null ? request.getProvince() : "Western");
        profile.setProfileCompleted(false);

        profile = studentProfileRepository.save(profile);

        auditLogService.log(user, "REGISTER", "User", user.getId(), "Student self-registered with student ID " + studentId, ipAddress);

        UserPrincipal principal = UserPrincipal.create(user);
        String token = jwtUtil.generateToken(principal);

        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getCompanyId(),
                profile.getId()
        );
    }

    @Transactional(readOnly = true)
    public User getCurrentAuthenticatedUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
            throw new BadRequestException("No authenticated user found in context");
        }
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found in database"));
    }
}

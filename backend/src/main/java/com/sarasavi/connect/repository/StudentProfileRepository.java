package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.StudentProfile;
import com.sarasavi.connect.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {
    Optional<StudentProfile> findByUser(User user);
    Optional<StudentProfile> findByUserId(Long userId);
    Optional<StudentProfile> findByStudentId(String studentId);
    boolean existsByStudentId(String studentId);

    @Query("SELECT s FROM StudentProfile s WHERE " +
           "(:query IS NULL OR LOWER(s.fullName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.studentId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.program) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(s.skills) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:district IS NULL OR s.district = :district) AND " +
           "(:program IS NULL OR s.program = :program)")
    Page<StudentProfile> searchStudents(@Param("query") String query,
                                        @Param("district") String district,
                                        @Param("program") String program,
                                        Pageable pageable);
}

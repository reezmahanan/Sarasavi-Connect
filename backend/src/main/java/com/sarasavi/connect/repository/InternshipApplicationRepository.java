package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.ApplicationStatus;
import com.sarasavi.connect.model.InternshipApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InternshipApplicationRepository extends JpaRepository<InternshipApplication, Long> {
    Optional<InternshipApplication> findByStudentIdAndInternshipId(Long studentId, Long internshipId);
    boolean existsByStudentIdAndInternshipId(Long studentId, Long internshipId);

    List<InternshipApplication> findByStudentId(Long studentId);
    List<InternshipApplication> findByInternshipId(Long internshipId);
    List<InternshipApplication> findByInternshipCompanyId(Long companyId);

    @Query("SELECT a FROM InternshipApplication a WHERE " +
           "(:studentId IS NULL OR a.student.id = :studentId) AND " +
           "(:companyId IS NULL OR a.internship.company.id = :companyId) AND " +
           "(:internshipId IS NULL OR a.internship.id = :internshipId) AND " +
           "(:status IS NULL OR a.status = :status)")
    Page<InternshipApplication> filterApplications(@Param("studentId") Long studentId,
                                                  @Param("companyId") Long companyId,
                                                  @Param("internshipId") Long internshipId,
                                                  @Param("status") ApplicationStatus status,
                                                  Pageable pageable);

    long countByStatus(ApplicationStatus status);
    long countByInternshipCompanyIdAndStatus(Long companyId, ApplicationStatus status);
}

package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.Internship;
import com.sarasavi.connect.model.InternshipStatus;
import com.sarasavi.connect.model.WorkArrangement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InternshipRepository extends JpaRepository<Internship, Long> {
    List<Internship> findByCompanyId(Long companyId);
    List<Internship> findByStatus(InternshipStatus status);

    @Query("SELECT i FROM Internship i WHERE " +
           "(:query IS NULL OR LOWER(i.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(i.company.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(i.requiredSkills) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(i.description) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:workArrangement IS NULL OR i.workArrangement = :workArrangement) AND " +
           "(:status IS NULL OR i.status = :status) AND " +
           "(:companyId IS NULL OR i.company.id = :companyId)")
    Page<Internship> searchInternships(@Param("query") String query,
                                       @Param("workArrangement") WorkArrangement workArrangement,
                                       @Param("status") InternshipStatus status,
                                       @Param("companyId") Long companyId,
                                       Pageable pageable);
}

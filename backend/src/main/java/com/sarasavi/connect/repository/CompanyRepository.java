package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.Company;
import com.sarasavi.connect.model.RecognitionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {
    List<Company> findByRecognitionStatus(RecognitionStatus status);

    @Query("SELECT c FROM Company c WHERE " +
           "(:query IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(c.industry) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(c.location) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:district IS NULL OR c.district = :district) AND " +
           "(:status IS NULL OR c.recognitionStatus = :status)")
    Page<Company> searchCompanies(@Param("query") String query,
                                  @Param("district") String district,
                                  @Param("status") RecognitionStatus status,
                                  Pageable pageable);
}

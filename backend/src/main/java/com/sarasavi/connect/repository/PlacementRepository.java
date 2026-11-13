package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.Placement;
import com.sarasavi.connect.model.PlacementStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlacementRepository extends JpaRepository<Placement, Long> {
    Optional<Placement> findByApplicationId(Long applicationId);
    List<Placement> findByStudentId(Long studentId);
    List<Placement> findByCompanyId(Long companyId);
    List<Placement> findByCoordinatorId(Long coordinatorId);
    List<Placement> findByCompanySupervisorId(Long supervisorId);

    Optional<Placement> findByStudentIdAndStatus(Long studentId, PlacementStatus status);
    boolean existsByStudentIdAndStatusIn(Long studentId, List<PlacementStatus> statuses);

    @Query("SELECT p FROM Placement p WHERE " +
           "(:studentId IS NULL OR p.student.id = :studentId) AND " +
           "(:companyId IS NULL OR p.company.id = :companyId) AND " +
           "(:coordinatorId IS NULL OR p.coordinator.id = :coordinatorId) AND " +
           "(:supervisorId IS NULL OR p.companySupervisor.id = :supervisorId) AND " +
           "(:status IS NULL OR p.status = :status)")
    Page<Placement> filterPlacements(@Param("studentId") Long studentId,
                                    @Param("companyId") Long companyId,
                                    @Param("coordinatorId") Long coordinatorId,
                                    @Param("supervisorId") Long supervisorId,
                                    @Param("status") PlacementStatus status,
                                    Pageable pageable);

    long countByStatus(PlacementStatus status);
}

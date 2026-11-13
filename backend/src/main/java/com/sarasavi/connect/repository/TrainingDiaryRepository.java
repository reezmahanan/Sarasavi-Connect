package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.DiaryStatus;
import com.sarasavi.connect.model.TrainingDiary;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TrainingDiaryRepository extends JpaRepository<TrainingDiary, Long> {
    List<TrainingDiary> findByPlacementIdOrderByWeekNumberAsc(Long placementId);
    Optional<TrainingDiary> findByPlacementIdAndWeekNumber(Long placementId, Integer weekNumber);

    @Query("SELECT d FROM TrainingDiary d WHERE " +
           "(:placementId IS NULL OR d.placement.id = :placementId) AND " +
           "(:status IS NULL OR d.status = :status) AND " +
           "(:supervisorId IS NULL OR d.placement.companySupervisor.id = :supervisorId)")
    Page<TrainingDiary> filterDiaries(@Param("placementId") Long placementId,
                                      @Param("status") DiaryStatus status,
                                      @Param("supervisorId") Long supervisorId,
                                      Pageable pageable);

    long countByPlacementCompanySupervisorIdAndStatus(Long supervisorId, DiaryStatus status);
}

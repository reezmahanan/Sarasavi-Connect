package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.Evaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EvaluationRepository extends JpaRepository<Evaluation, Long> {
    Optional<Evaluation> findByPlacementId(Long placementId);
    boolean existsByPlacementId(Long placementId);
}

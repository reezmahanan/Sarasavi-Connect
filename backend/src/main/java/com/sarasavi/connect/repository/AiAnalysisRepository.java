package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.AiAnalysis;
import com.sarasavi.connect.model.AnalysisType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiAnalysisRepository extends JpaRepository<AiAnalysis, Long> {
    List<AiAnalysis> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<AiAnalysis> findByUserIdAndAnalysisTypeOrderByCreatedAtDesc(Long userId, AnalysisType analysisType);
    void deleteByUserId(Long userId);
}

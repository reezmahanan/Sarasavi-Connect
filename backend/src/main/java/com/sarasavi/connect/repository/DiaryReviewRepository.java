package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.DiaryReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DiaryReviewRepository extends JpaRepository<DiaryReview, Long> {
    List<DiaryReview> findByDiaryIdOrderByCreatedAtDesc(Long diaryId);
}

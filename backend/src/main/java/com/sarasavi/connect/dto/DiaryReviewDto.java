package com.sarasavi.connect.dto;

import com.sarasavi.connect.model.DiaryReview;
import com.sarasavi.connect.model.DiaryStatus;

import java.time.LocalDateTime;

public class DiaryReviewDto {
    private Long id;
    private Long diaryId;
    private Long reviewerId;
    private String reviewerName;
    private DiaryStatus previousStatus;
    private DiaryStatus newStatus;
    private String comments;
    private LocalDateTime createdAt;

    public DiaryReviewDto() {}

    public static DiaryReviewDto fromEntity(DiaryReview review) {
        DiaryReviewDto dto = new DiaryReviewDto();
        dto.setId(review.getId());
        dto.setDiaryId(review.getDiary() != null ? review.getDiary().getId() : null);
        if (review.getReviewer() != null) {
            dto.setReviewerId(review.getReviewer().getId());
            dto.setReviewerName(review.getReviewer().getFullName());
        }
        dto.setPreviousStatus(review.getPreviousStatus());
        dto.setNewStatus(review.getNewStatus());
        dto.setComments(review.getComments());
        dto.setCreatedAt(review.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getDiaryId() { return diaryId; }
    public void setDiaryId(Long diaryId) { this.diaryId = diaryId; }

    public Long getReviewerId() { return reviewerId; }
    public void setReviewerId(Long reviewerId) { this.reviewerId = reviewerId; }

    public String getReviewerName() { return reviewerName; }
    public void setReviewerName(String reviewerName) { this.reviewerName = reviewerName; }

    public DiaryStatus getPreviousStatus() { return previousStatus; }
    public void setPreviousStatus(DiaryStatus previousStatus) { this.previousStatus = previousStatus; }

    public DiaryStatus getNewStatus() { return newStatus; }
    public void setNewStatus(DiaryStatus newStatus) { this.newStatus = newStatus; }

    public String getComments() { return comments; }
    public void setComments(String comments) { this.comments = comments; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

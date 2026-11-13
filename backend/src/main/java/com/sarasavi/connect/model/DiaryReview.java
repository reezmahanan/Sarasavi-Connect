package com.sarasavi.connect.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "diary_reviews")
public class DiaryReview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "diary_id", nullable = false)
    private TrainingDiary diary;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "reviewer_id", nullable = false)
    private User reviewer;

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_status", length = 50)
    private DiaryStatus previousStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status", nullable = false, length = 50)
    private DiaryStatus newStatus;

    @Column(columnDefinition = "TEXT")
    private String comments;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public DiaryReview() {}

    public DiaryReview(TrainingDiary diary, User reviewer, DiaryStatus previousStatus, DiaryStatus newStatus, String comments) {
        this.diary = diary;
        this.reviewer = reviewer;
        this.previousStatus = previousStatus;
        this.newStatus = newStatus;
        this.comments = comments;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public TrainingDiary getDiary() { return diary; }
    public void setDiary(TrainingDiary diary) { this.diary = diary; }

    public User getReviewer() { return reviewer; }
    public void setReviewer(User reviewer) { this.reviewer = reviewer; }

    public DiaryStatus getPreviousStatus() { return previousStatus; }
    public void setPreviousStatus(DiaryStatus previousStatus) { this.previousStatus = previousStatus; }

    public DiaryStatus getNewStatus() { return newStatus; }
    public void setNewStatus(DiaryStatus newStatus) { this.newStatus = newStatus; }

    public String getComments() { return comments; }
    public void setComments(String comments) { this.comments = comments; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

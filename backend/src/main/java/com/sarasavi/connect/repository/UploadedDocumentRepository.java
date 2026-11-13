package com.sarasavi.connect.repository;

import com.sarasavi.connect.model.UploadedDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UploadedDocumentRepository extends JpaRepository<UploadedDocument, Long> {
    List<UploadedDocument> findByUploadedByIdOrderByCreatedAtDesc(Long userId);
}

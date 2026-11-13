package com.sarasavi.connect.controller;

import com.sarasavi.connect.model.DocumentType;
import com.sarasavi.connect.model.UploadedDocument;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.service.AuthService;
import com.sarasavi.connect.service.DocumentService;
import com.sarasavi.connect.service.StudentProfileService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;
    private final AuthService authService;
    private final StudentProfileService profileService;

    public DocumentController(DocumentService documentService, AuthService authService, StudentProfileService profileService) {
        this.documentService = documentService;
        this.authService = authService;
        this.profileService = profileService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "type", defaultValue = "CV") DocumentType docType) {
        User user = authService.getCurrentAuthenticatedUser();
        UploadedDocument doc = documentService.storeDocument(file, user, docType);

        if (docType == DocumentType.CV) {
            try {
                var profile = profileService.getProfileByUserId(user.getId());
                profileService.attachCvDocument(profile.getId(), doc.getId(), user);
            } catch (Exception ignored) {}
        }

        return ResponseEntity.ok(Map.of(
                "id", doc.getId(),
                "originalFilename", doc.getOriginalFilename(),
                "contentType", doc.getContentType(),
                "fileSize", doc.getFileSize(),
                "documentType", doc.getDocumentType()
        ));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadDocument(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        UploadedDocument doc = documentService.getDocumentById(id);
        Resource resource = documentService.loadAsResource(id, user);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(doc.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getOriginalFilename() + "\"")
                .body(resource);
    }
}

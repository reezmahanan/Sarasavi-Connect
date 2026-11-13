package com.sarasavi.connect.service;

import com.sarasavi.connect.exception.BadRequestException;
import com.sarasavi.connect.exception.ForbiddenException;
import com.sarasavi.connect.exception.ResourceNotFoundException;
import com.sarasavi.connect.model.DocumentType;
import com.sarasavi.connect.model.Role;
import com.sarasavi.connect.model.UploadedDocument;
import com.sarasavi.connect.model.User;
import com.sarasavi.connect.repository.UploadedDocumentRepository;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class DocumentService {

    private final UploadedDocumentRepository documentRepository;
    private final Path storageDirectory;
    private final long maxFileSizeBytes;

    public DocumentService(
            UploadedDocumentRepository documentRepository,
            @Value("${app.upload.dir:./uploads/documents}") String uploadDir,
            @Value("${app.upload.max-file-size-bytes:5242880}") long maxFileSizeBytes) {
        this.documentRepository = documentRepository;
        this.maxFileSizeBytes = maxFileSizeBytes;
        this.storageDirectory = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.storageDirectory);
        } catch (IOException e) {
            throw new RuntimeException("Could not create storage directory: " + this.storageDirectory, e);
        }
    }

    @Transactional
    public UploadedDocument storeDocument(MultipartFile file, User user, DocumentType docType) {
        if (file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }
        if (file.getSize() > maxFileSizeBytes) {
            throw new BadRequestException("File exceeds maximum allowed size of 5MB");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null) {
            originalFilename = "unnamed_document";
        }

        // Validate extension
        String lowerName = originalFilename.toLowerCase();
        boolean isPdf = lowerName.endsWith(".pdf");
        boolean isDocx = lowerName.endsWith(".docx");

        if (!isPdf && !isDocx) {
            throw new BadRequestException("Only PDF and DOCX documents are accepted for CV uploads");
        }

        // Validate magic bytes
        try (InputStream is = file.getInputStream()) {
            byte[] header = new byte[4];
            int read = is.read(header);
            if (read < 4) {
                throw new BadRequestException("File format corrupted or too short");
            }

            if (isPdf) {
                // PDF magic bytes: %PDF (0x25, 0x50, 0x44, 0x46)
                if (header[0] != 0x25 || header[1] != 0x50 || header[2] != 0x44 || header[3] != 0x46) {
                    throw new BadRequestException("Invalid PDF file signature");
                }
            } else {
                // DOCX magic bytes: PK\x03\x04 (0x50, 0x4B, 0x03, 0x04)
                if (header[0] != 0x50 || header[1] != 0x4B || header[2] != 0x03 || header[3] != 0x04) {
                    throw new BadRequestException("Invalid DOCX file signature");
                }
            }
        } catch (IOException e) {
            throw new BadRequestException("Could not read uploaded file signature: " + e.getMessage());
        }

        // Generate safe unique storage filename
        String ext = isPdf ? ".pdf" : ".docx";
        String storageFilename = UUID.randomUUID() + ext;
        Path targetPath = storageDirectory.resolve(storageFilename);

        try {
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file on disk", e);
        }

        UploadedDocument document = new UploadedDocument(
                originalFilename,
                storageFilename,
                isPdf ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                file.getSize(),
                user,
                docType
        );

        return documentRepository.save(document);
    }

    @Transactional(readOnly = true)
    public Resource loadAsResource(Long documentId, User currentUser) {
        UploadedDocument doc = getDocumentById(documentId);
        authorizeAccess(doc, currentUser);

        try {
            Path filePath = storageDirectory.resolve(doc.getStorageFilename()).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new ResourceNotFoundException("File not found on storage");
            }
        } catch (Exception e) {
            throw new ResourceNotFoundException("Could not read file: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public String extractText(Long documentId, User currentUser) {
        UploadedDocument doc = getDocumentById(documentId);
        authorizeAccess(doc, currentUser);

        Path filePath = storageDirectory.resolve(doc.getStorageFilename()).normalize();
        File file = filePath.toFile();
        if (!file.exists()) {
            throw new ResourceNotFoundException("Underlying document file missing from server storage");
        }

        if (doc.getStorageFilename().toLowerCase().endsWith(".pdf")) {
            try (PDDocument pdDocument = Loader.loadPDF(file)) {
                PDFTextStripper stripper = new PDFTextStripper();
                return stripper.getText(pdDocument);
            } catch (IOException e) {
                throw new BadRequestException("Failed to extract text from PDF document: " + e.getMessage());
            }
        } else if (doc.getStorageFilename().toLowerCase().endsWith(".docx")) {
            try (InputStream fis = Files.newInputStream(filePath);
                 XWPFDocument xwpfDocument = new XWPFDocument(fis);
                 XWPFWordExtractor extractor = new XWPFWordExtractor(xwpfDocument)) {
                return extractor.getText();
            } catch (IOException e) {
                throw new BadRequestException("Failed to extract text from DOCX document: " + e.getMessage());
            }
        }

        throw new BadRequestException("Unsupported document type for text extraction");
    }

    @Transactional(readOnly = true)
    public UploadedDocument getDocumentById(Long id) {
        return documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with ID: " + id));
    }

    public void authorizeAccess(UploadedDocument doc, User currentUser) {
        if (currentUser.getRole() == Role.ADMIN || currentUser.getRole() == Role.COORDINATOR) {
            return;
        }
        if (doc.getUploadedBy().getId().equals(currentUser.getId())) {
            return;
        }
        if (currentUser.getRole() == Role.COMPANY_SUPERVISOR) {
            // Supervisors are permitted to view applicant documents for their company
            return;
        }
        throw new ForbiddenException("You are not authorized to access this document");
    }
}

# Sarasavi Connect — API Documentation

This document describes the REST APIs exposed by the **Sarasavi Connect** backend (`http://localhost:8080/api`).

All endpoints returning or accepting JSON require standard `Content-Type: application/json` headers unless uploading `multipart/form-data`. Protected endpoints require an `Authorization: Bearer <jwt_token>` header.

---

## Table of Contents
1. [Authentication (`/api/auth`)](#1-authentication-apiauth)
2. [Student Profiles (`/api/students`)](#2-student-profiles-apistudents)
3. [Companies (`/api/companies`)](#3-companies-apicompanies)
4. [Internships (`/api/internships`)](#4-internships-apiinternships)
5. [Applications (`/api/applications`)](#5-applications-apiapplications)
6. [Placements (`/api/placements`)](#6-placements-apiplacements)
7. [Training Diaries (`/api/diaries`)](#7-training-diaries-apidiaries)
8. [Evaluations (`/api/evaluations`)](#8-evaluations-apievaluations)
9. [Documents & CV Uploads (`/api/documents`)](#9-documents--cv-uploads-apidocuments)
10. [AI Services (`/api/ai`)](#10-ai-services-apiai)
11. [Notifications (`/api/notifications`)](#11-notifications-apinotifications)
12. [Reports & PDF Export (`/api/reports`)](#12-reports--pdf-export-apireports)
13. [Admin & Audit Logs (`/api/admin`)](#13-admin--audit-logs-apiadmin)

---

## 1. Authentication (`/api/auth`)

### `POST /api/auth/login`
Authenticate a user and return a signed JWT.
- **Access**: Public
- **Request Body**:
  ```json
  {
    "email": "student@sarasavi.lk",
    "password": "Password123!"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "userId": 1,
    "email": "student@sarasavi.lk",
    "fullName": "Kasun Perera",
    "role": "STUDENT",
    "companyId": null
  }
  ```

### `POST /api/auth/register`
Self-service registration for new students. Non-student roles cannot be registered through this endpoint.
- **Access**: Public
- **Request Body**:
  ```json
  {
    "email": "newstudent@sarasavi.lk",
    "password": "Password123!",
    "fullName": "Chamari Atapattu",
    "studentRegistrationNumber": "IT/2026/045",
    "institute": "SLIIT",
    "faculty": "Computing",
    "studyYear": 3
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "userId": 5,
    "email": "newstudent@sarasavi.lk",
    "fullName": "Chamari Atapattu",
    "role": "STUDENT"
  }
  ```

### `GET /api/auth/me`
Retrieve currently authenticated user details.
- **Access**: Authenticated users

---

## 2. Student Profiles (`/api/students`)

### `GET /api/students/me`
Retrieve the profile of the authenticated student.
- **Access**: `STUDENT`

### `PUT /api/students/me`
Update the student profile (district, province, skills, internship preferences, portfolio links).
- **Access**: `STUDENT`
- **Request Body**:
  ```json
  {
    "phone": "+94 77 123 4567",
    "institute": "University of Moratuwa",
    "degreeProgram": "BSc (Hons) in Information Technology",
    "studyYear": 3,
    "district": "Colombo",
    "province": "Western",
    "skills": ["Java", "Spring Boot", "React", "Docker", "SQL"],
    "preferredRole": "Full-Stack Software Engineer",
    "workArrangement": "HYBRID",
    "requiredDurationWeeks": 24,
    "linkedinUrl": "https://linkedin.com/in/kasunperera",
    "githubUrl": "https://github.com/kasunperera"
  }
  ```

### `GET /api/students`
List all student profiles with optional search and filters.
- **Access**: `COORDINATOR`, `ADMIN`

---

## 3. Companies (`/api/companies`)

### `GET /api/companies`
List companies. Supports search, industry filters, and recognition status filtering.
- **Access**: Public / Authenticated

### `POST /api/companies`
Register a new partner company.
- **Access**: `ADMIN`, `COORDINATOR`

### `PUT /api/companies/{id}/verify`
Update the recognition status of a company (`VERIFIED`, `PENDING_VERIFICATION`, `UNKNOWN`) with verification notes.
- **Access**: `COORDINATOR`, `ADMIN`

---

## 4. Internships (`/api/internships`)

### `GET /api/internships`
List open internship opportunities with pagination and filtering (`keyword`, `workArrangement`, `recognitionStatus`, `district`, `role`).
- **Access**: Public / Authenticated

### `GET /api/internships/{id}`
Retrieve complete internship opportunity details including company profile.
- **Access**: Public / Authenticated

### `POST /api/internships`
Create a new internship opportunity listing.
- **Access**: `COMPANY_SUPERVISOR` (for own company), `ADMIN`
- **Request Body**:
  ```json
  {
    "companyId": 1,
    "title": "Associate Software Engineer - Java / Cloud",
    "description": "Work on enterprise Spring Boot microservices and AWS cloud deployments.",
    "requiredSkills": ["Java", "Spring Boot", "Docker", "MySQL"],
    "location": "Colombo 03",
    "workArrangement": "HYBRID",
    "durationWeeks": 24,
    "monthlyStipend": 50000.0,
    "availablePositions": 3,
    "applicationDeadline": "2026-12-31T23:59:59"
  }
  ```

### `PUT /api/internships/{id}/status`
Update listing status (`OPEN`, `CLOSED`, `ARCHIVED`).
- **Access**: `COMPANY_SUPERVISOR`, `ADMIN`

---

## 5. Applications (`/api/applications`)

### `POST /api/applications`
Submit an internship application with CV attachment and optional cover note. Duplicate applications to the same internship are blocked.
- **Access**: `STUDENT`
- **Request Body**:
  ```json
  {
    "internshipId": 1,
    "coverLetter": "I am passionate about backend engineering with Spring Boot and microservices.",
    "cvDocumentId": 1
  }
  ```

### `GET /api/applications/my`
List applications submitted by the logged-in student.
- **Access**: `STUDENT`

### `GET /api/applications/internship/{internshipId}`
List applications received for a specific internship.
- **Access**: `COMPANY_SUPERVISOR` (own company listings), `COORDINATOR`, `ADMIN`

### `PUT /api/applications/{id}/status`
Update application status (`UNDER_REVIEW`, `INTERVIEW_SCHEDULED`, `OFFERED`, `REJECTED`). Records status audit history.
- **Access**: `COMPANY_SUPERVISOR` (own company), `ADMIN`

### `POST /api/applications/{id}/accept`
Accept an internship offer. Automatically transitions application to `OFFER_ACCEPTED` and creates a `PENDING_APPROVAL` placement request for coordinator review.
- **Access**: `STUDENT` (applicant)

### `POST /api/applications/{id}/withdraw`
Withdraw a submitted or pending application.
- **Access**: `STUDENT` (applicant)

---

## 6. Placements (`/api/placements`)

### `GET /api/placements`
List placements with filters (`status`, `coordinatorId`, `companyId`, `studentId`).
- **Access**: `COORDINATOR`, `COMPANY_SUPERVISOR`, `ADMIN`

### `GET /api/placements/my`
Retrieve the current placement for the authenticated student.
- **Access**: `STUDENT`

### `PUT /api/placements/{id}/approval`
Coordinator approves or rejects a placement request with a documented reason, assigning a company supervisor and start/end dates.
- **Access**: `COORDINATOR`
- **Request Body**:
  ```json
  {
    "approved": true,
    "rejectionReason": null,
    "companySupervisorId": 3,
    "startDate": "2026-11-15",
    "endDate": "2027-05-15",
    "trainingObjectives": "Master full-stack enterprise development, microservices, and Agile CI/CD workflows."
  }
  ```

### `PUT /api/placements/{id}/complete`
Coordinator finalizes and certifies the internship placement after evaluating feedback.
- **Access**: `COORDINATOR`

---

## 7. Training Diaries (`/api/diaries`)

### `GET /api/diaries/placement/{placementId}`
List weekly diary entries for a placement.
- **Access**: `STUDENT` (own placement), `COMPANY_SUPERVISOR`, `COORDINATOR`

### `POST /api/diaries`
Create or save a draft weekly training diary entry.
- **Access**: `STUDENT`
- **Request Body**:
  ```json
  {
    "placementId": 1,
    "weekNumber": 2,
    "startDate": "2026-11-22",
    "endDate": "2026-11-28",
    "tasksCompleted": "Implemented Flyway database migrations and integrated Spring Security JWT filters.",
    "skillsLearned": "Database version control, JWT claims validation, Spring Security filters.",
    "challengesAndSolutions": "Encountered circular dependency in auth filters; resolved with decoupled UserDetailsService.",
    "nextWeekGoals": "Build REST controllers for training diary approval and review workflows.",
    "studentReflection": "Gained a much deeper understanding of stateless REST security.",
    "isSubmitted": false
  }
  ```

### `PUT /api/diaries/{id}`
Update a draft or returned diary entry. Approved entries are locked against silent modification.
- **Access**: `STUDENT`

### `POST /api/diaries/{id}/review`
Supervisor reviews and approves or requests changes on a submitted diary.
- **Access**: `COMPANY_SUPERVISOR`, `COORDINATOR`
- **Request Body**:
  ```json
  {
    "status": "APPROVED",
    "feedbackComments": "Excellent technical progress and clear documentation of architectural solutions."
  }
  ```

---

## 8. Evaluations (`/api/evaluations`)

### `GET /api/evaluations/placement/{placementId}`
Retrieve the supervisor evaluation and ratings for a placement.
- **Access**: `STUDENT`, `COMPANY_SUPERVISOR`, `COORDINATOR`, `ADMIN`

### `POST /api/evaluations`
Supervisor records final evaluation across 5 key competencies (1-5 scale) and qualitative feedback.
- **Access**: `COMPANY_SUPERVISOR`
- **Request Body**:
  ```json
  {
    "placementId": 1,
    "technicalSkillsRating": 5,
    "communicationRating": 4,
    "teamworkRating": 5,
    "professionalismRating": 5,
    "learningProgressRating": 5,
    "summaryFeedback": "Kasun demonstrated outstanding technical aptitude, initiative, and teamwork throughout his industrial training.",
    "strengths": "Fast learner, excellent problem-solving ability with Spring Boot.",
    "areasForImprovement": "Continue strengthening automated test coverage."
  }
  ```

---

## 9. Documents & CV Uploads (`/api/documents`)

### `POST /api/documents/upload`
Upload a student CV or document (`multipart/form-data`). Validated via magic bytes (`%PDF`, `PK\x03\x04`), 5MB size limit, and stored securely with UUID keys.
- **Access**: `STUDENT`
- **Parameters**: `file` (Multipart file), `documentType` (`CV`, `TRAINING_AGREEMENT`, `EVALUATION_SHEET`, `OTHER`)

### `GET /api/documents/{id}/download`
Securely download an uploaded document.
- **Access**: Document owner, assigned supervisor, coordinator, admin.

---

## 10. AI Services (`/api/ai`)

### `POST /api/ai/cv-match-preview`
Pre-extract CV text, run deterministic PII scrubbing (removing NIC, phone numbers, emails, addresses), and return the exact text payload that will be sent to the AI model for explicit student inspection and consent.
- **Access**: `STUDENT`
- **Request Body**:
  ```json
  {
    "internshipId": 1,
    "cvDocumentId": 1
  }
  ```

### `POST /api/ai/cv-match`
Execute CV-to-Internship Match Analysis with explicit student consent. Deterministically normalizes skills and utilizes contextual Gemini AI advice. Validated against strict JSON schema. Does **not** output arbitrary match percentages or auto-reject applicants.
- **Access**: `STUDENT`
- **Request Body**:
  ```json
  {
    "internshipId": 1,
    "cvDocumentId": 1,
    "consentGiven": true
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "id": 12,
    "isMock": false,
    "providerName": "Google Gemini (gemini-1.5-flash)",
    "matchedSkills": [
      { "skill": "Java", "cvEvidence": "Built Spring Boot REST APIs with Java 17." },
      { "skill": "MySQL", "cvEvidence": "Designed relational database schemas with Flyway migrations." }
    ],
    "missingSkills": [
      { "skill": "Docker", "context": "No explicit Docker containerization projects noted in CV." }
    ],
    "suggestedWordingImprovements": [
      "Highlight microservices architecture and JWT authentication in your core projects section."
    ],
    "practicalLearningTasks": [
      "Containerize your Spring Boot backend with Docker and create a multi-container docker-compose setup.",
      "Practice unit testing Spring Data JPA repositories with Testcontainers.",
      "Implement a CI/CD GitHub Actions workflow that executes automated tests on pull requests."
    ],
    "limitationsDisclaimer": "This analysis compares keywords and semantic context from the provided CV against the internship requirements. Lack of evidence in the CV does not imply lack of skill."
  }
  ```

### `POST /api/ai/diary-assistant`
Format rough bullet points into a structured weekly diary draft. Strict anti-hallucination prompt prevents inventing hours or tasks; missing items are explicitly flagged as `[Needs your input]`.
- **Access**: `STUDENT`
- **Request Body**:
  ```json
  {
    "weekNumber": 2,
    "rawNotes": "Fixed bug in login filter. Created database migration for notifications. Had call with supervisor."
  }
  ```

### `GET /api/ai/history`
List student's saved AI analysis records.
- **Access**: `STUDENT`

### `DELETE /api/ai/{id}`
Delete a saved AI analysis record.
- **Access**: `STUDENT`

---

## 11. Notifications (`/api/notifications`)

### `GET /api/notifications`
Get unread and recent in-app notifications for the logged-in user.
- **Access**: Authenticated users

### `PUT /api/notifications/{id}/read`
Mark a notification as read.
- **Access**: Notification recipient

### `PUT /api/notifications/read-all`
Mark all notifications as read.
- **Access**: Authenticated users

---

## 12. Reports & PDF Export (`/api/reports`)

### `GET /api/reports/completion/{placementId}/pdf`
Generate an OpenPDF official internship training completion record. Includes supervisor ratings, hours completed, training objectives, and formal system verification disclaimer:
> *"SYSTEM-GENERATED INTERNSHIP RECORD - NOT AN OFFICIAL INSTITUTE-ISSUED CERTIFICATE"*
- **Access**: `STUDENT`, `COORDINATOR`, `COMPANY_SUPERVISOR`, `ADMIN`

### `GET /api/reports/statistics`
Retrieve system-wide placement metrics and distribution by province/district.
- **Access**: `COORDINATOR`, `ADMIN`

---

## 13. Admin & Audit Logs (`/api/admin`)

### `GET /api/admin/users`
List system users with role filtering.
- **Access**: `ADMIN`

### `POST /api/admin/users/invite`
Provision a privileged account (`COORDINATOR`, `COMPANY_SUPERVISOR`, `ADMIN`).
- **Access**: `ADMIN`

### `GET /api/admin/audit-logs`
Retrieve tamper-evident system audit log records (actor, action, entity, timestamp, IP address).
- **Access**: `ADMIN`

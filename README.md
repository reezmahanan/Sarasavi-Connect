# 🎓 Sarasavi Connect — AI-Assisted Internship & Industrial Training Management Platform

[![Java 17](https://img.shields.io/badge/Java-17-orange.svg)](https://adoptium.net)
[![Spring Boot 3.3.5](https://img.shields.io/badge/Spring%20Boot-3.3.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React 19](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.x-purple.svg)](https://vitejs.dev)
[![MySQL 8](https://img.shields.io/badge/MySQL-8.0-blue.svg)](https://www.mysql.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Sarasavi Connect** is an end-to-end industrial training and internship lifecycle management platform tailored for Sri Lankan higher education students, university/institute training coordinators, and industry supervisors.

The platform streamlines the complete training journey:
```text
Student Profile ➔ Internship Application ➔ Company Decision ➔ Coordinator Placement Approval
➔ Weekly Training Diary ➔ Supervisor Feedback ➔ Final Evaluation ➔ Certified Completion Record
```

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Frontend ["Frontend (React 19 + Vite + Lucide)"]
        UI[Glassmorphism UI & Responsive Layout]
        AuthCtx[Auth Context & 1-Click Persona Switcher]
        Modals[AI Match Modal / Diary Assistant / Report Modal]
    end

    subgraph Backend ["Backend (Spring Boot 3.3.5 - Java 17)"]
        Sec[Spring Security & JWT Filter]
        Router[REST Controllers]
        
        subgraph CoreServices ["Core Services"]
            AuthSvc[Auth & Profile Service]
            AppSvc[Application & Placement Service]
            DiarySvc[Diary & Evaluation Service]
            DocSvc[Document & CV Service (PDFBox/POI)]
            RepSvc[OpenPDF Report Generator]
        end

        subgraph AIService ["AI Subsystem"]
            PII[PII Redactor (NIC/Phone/Email Scrubbing)]
            SkillMatch[Deterministic Skill Matcher]
            GeminiRouter[Gemini Router: Live vs Mock Provider]
        end
    end

    subgraph Storage ["Data & Storage"]
        DB[(MySQL 8 / H2 Fallback)]
        Uploads[UUID Document Storage]
    end

    subgraph CloudAI ["AI Cloud Provider"]
        Gemini[Google Gemini API (gemini-1.5-flash)]
    end

    UI --> Sec
    AuthCtx --> Sec
    Modals --> Sec
    Sec --> Router
    Router --> CoreServices
    Router --> AIService
    CoreServices --> DB
    DocSvc --> Uploads
    AIService --> GeminiRouter
    GeminiRouter -.->|Mock Mode: false| Gemini
```

---

## 🚀 Key Features

### 1. 👥 Role-Based Access Control (RBAC)
- **STUDENT**: Build complete profile with Sri Lankan district/province mapping, upload CV (PDF/DOCX), browse verified opportunities, submit applications, accept placement offers, submit weekly diaries, and use AI career assistance. Public registration only creates student accounts.
- **COORDINATOR**: Review student applications, approve/reject placements with written reasons, assign supervisors, track training progress across Sri Lankan institutes, and certify completions.
- **COMPANY_SUPERVISOR**: Post internship opportunities for their company, review applicants, record hiring decisions (Interview, Offer, Reject), review weekly diaries, and record 5-dimension competency evaluations.
- **ADMIN**: Manage users, invite privileged roles, oversee partner companies and recognition verification, configure settings, and audit system logs.

### 2. 🤖 AI-Assisted Career Subsystem
- **CV–Internship Match Analysis**:
  - Deterministically extracts and parses text from uploaded CVs (using Apache PDFBox 3 and POI 5).
  - Previews redacted text and requires **explicit student consent** before transmission.
  - Removes sensitive PII (Sri Lankan NIC numbers, phone numbers, email addresses, and postal addresses).
  - Deterministically maps skills while using Google Gemini for contextual feedback and suggested phrasing.
  - Suggests **3 concrete learning tasks** and states clear analysis limitations.
  - **No arbitrary match percentages** and **never auto-rejects** applicants.
  - Validated against a strict JSON schema.
- **Weekly Training Diary Assistant**:
  - Organizes rough bullet points into professional weekly diary entries.
  - Strictly grounded in student-supplied facts (prevents AI hallucination of tasks or hours).
  - Explicitly flags unmentioned details as `[Needs your input]`.
  - Generates an editable draft; never auto-submits or auto-approves diaries.
- **Dual AI Engine**:
  - Supports live **Google Gemini API** (`gemini-1.5-flash`).
  - Includes an **explicitly labelled Mock Provider** (`isMock: true`) for offline testing and local demonstrations without an API key.

### 3. 🛡️ Robust Security & Data Protection
- **Document Protection**: Magic-byte inspection validates true PDF (`%PDF`) and DOCX (`PK\x03\x04`) binary headers, preventing malicious file uploads. Files are constrained to a 5MB limit and stored server-side under random UUID filenames.
- **Server-Side Authorization**: Business logic enforces ownership boundaries in services (students can only edit their own diaries; supervisors can only access their company's applicants).
- **Audit Trails**: Application state transitions and placement decisions record actors, timestamps, and notes.

### 4. 📄 Official Training Summary PDF Export
- Generates downloadable, vector-rendered summary sheets using OpenPDF.
- Formally carries the system verification stamp:
  > *"SYSTEM-GENERATED INTERNSHIP RECORD - NOT AN OFFICIAL INSTITUTE-ISSUED CERTIFICATE"*

### 5. 🔄 Legacy Data Migration
- Seamlessly detects legacy student records stored in browser `localStorage` from the previous portal version and provides a 1-click wizard to migrate them directly to the relational database.

---

## 🛠️ Technology Stack & Versions

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Backend** | Java | 17 LTS (Eclipse Temurin) | Runtime platform |
| **Framework** | Spring Boot | 3.3.5 | Core REST APIs, dependency injection |
| **Security** | Spring Security & JJWT | 6.x / 0.12.6 | Stateless JWT authentication & RBAC |
| **Persistence** | Spring Data JPA / Hibernate | 6.5.x | ORM & relational mappings |
| **Database** | MySQL / H2 Fallback | 8.0 / 2.2 | Primary database & zero-config dev fallback |
| **Migrations** | Flyway | 10.x | Versioned database schema & demo seeding |
| **Document Processing** | Apache PDFBox / Apache POI | 3.0.3 / 5.3.0 | Server-side PDF and DOCX text extraction |
| **PDF Generation** | OpenPDF | 1.3.40 | System-generated internship completion records |
| **Frontend** | React | 19.x | Component-based interactive UI |
| **Build Tool** | Vite | 6.x | Fast development server & production bundler |
| **Styling** | Vanilla CSS | CSS3 / Glassmorphism | Custom design tokens, light/dark themes |
| **Icons** | Lucide React | 1.x | Accessible modern UI icons |
| **Containers** | Docker & Docker Compose | Compose v2 | Multi-container local orchestration |

---

## 👥 Demo Accounts & Personas

For rapid testing, the system is pre-seeded with sample users across all four roles. You can either log in using these credentials or use the **1-Click Persona Quick-Switcher** located in the top navigation bar.

| Role | Email | Password | Display Name & Organization |
| :--- | :--- | :--- | :--- |
| **STUDENT** | `student@sarasavi.lk` | `Password123!` | Kasun Perera *(University of Moratuwa)* |
| **COORDINATOR** | `coordinator@sarasavi.lk` | `Password123!` | Dr. Sunethra Silva *(Academic Coordinator)* |
| **SUPERVISOR** | `supervisor@lankatech.lk` | `Password123!` | Rohan Jayasuriya *(Lanka Cloud Innovations)* |
| **ADMIN** | `admin@sarasavi.lk` | `Password123!` | System Administrator *(Sarasavi Platform)* |

*Note: All pre-seeded partner companies (e.g., Lanka Cloud Innovations, Ceylon Digital Labs, Ruhuna Software Solutions) and internship opportunities are fictional.*

---

## ⚡ Quick Start Guide

### Option 1: Run with Docker Compose (Recommended)

Make sure [Docker](https://www.docker.com/) is installed and running on your system.

1. **Clone the repository**:
   ```bash
   git clone https://github.com/reezmahanan/Sarasavi-Connect.git
   cd Sarasavi-Connect
   ```

2. **Configure environment variables (optional)**:
   ```bash
   cp .env.example .env
   ```
   *(By default, `GEMINI_MOCK_MODE=true` is enabled so you don't even need an API key to test all AI features).*

3. **Launch all containers**:
   ```bash
   docker compose up --build
   ```

4. **Access the application**:
   - **Frontend UI**: [http://localhost:5173](http://localhost:5173) or [http://localhost](http://localhost)
   - **Backend API**: [http://localhost:8080/api](http://localhost:8080/api)
   - **MySQL Database**: `localhost:3306` (Database: `sarasavi_db`, User: `sarasavi_user`, Password: `sarasavi_pass`)

---

### Option 2: Run Locally for Development

#### Prerequisites
- **Java 17+** (`java -version`)
- **Maven 3.8+** (`mvn -v`)
- **Node.js 18+ & npm** (`node -v`)

#### 1. Start the Backend
The backend defaults to an embedded in-memory H2 database in MySQL compatibility mode when no external MySQL instance is running:
```bash
cd backend
mvn spring-boot:run
```
The Spring Boot server will start on `http://localhost:8080`.

*(Optional: To run with a local MySQL instance, start MySQL, create database `sarasavi_db`, and set `SPRING_PROFILES_ACTIVE=prod,mysql`).*

#### 2. Start the Frontend
In another terminal:
```bash
# In the root workspace directory
npm install
npm run dev
```
The Vite development server will start on `http://localhost:5173` with automatic API proxying to `http://localhost:8080`.

---

## 🧪 Verification & Automated Testing

The backend includes a comprehensive suite of unit and integration tests verifying authentication, role-based authorization, security filters, document upload restrictions, PII scrubbing, and the complete 14-step industrial training lifecycle.

Run the test suite:
```bash
mvn -f backend/pom.xml test
```

### Verified Test Results:
```text
[INFO] Running com.sarasavi.connect.AuthAndRbacTests
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.sarasavi.connect.AiAndDocumentSecurityTests
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.sarasavi.connect.CompleteEndToEndWorkflowIntegrationTest
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] Tests run: 8, Failures: 0, Errors: 0, Skipped: 0
```

Frontend production build check:
```bash
npm run build
```
Builds cleanly with zero errors to `dist/`.

---

## 📖 API Documentation

Complete REST API specifications, request/response bodies, query parameters, and error status codes are documented in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

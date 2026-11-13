-- V1__init_schema.sql
-- Sarasavi Connect schema initialization

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(50) NOT NULL,
    company_id BIGINT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS uploaded_documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    original_filename VARCHAR(255) NOT NULL,
    storage_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    uploaded_by BIGINT NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_docs_user FOREIGN KEY (uploaded_by) REFERENCES users (id)
);

CREATE TABLE IF NOT EXISTS student_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    student_id VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(50),
    nic VARCHAR(50),
    institute VARCHAR(150),
    program VARCHAR(150),
    study_year VARCHAR(50),
    district VARCHAR(50),
    province VARCHAR(50),
    preferred_role VARCHAR(100),
    work_arrangement_pref VARCHAR(50) DEFAULT 'HYBRID',
    available_date DATE,
    required_duration_weeks INT DEFAULT 24,
    skills TEXT,
    portfolio_links TEXT,
    cv_document_id BIGINT NULL,
    profile_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_profile_cv FOREIGN KEY (cv_document_id) REFERENCES uploaded_documents (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS companies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    industry VARCHAR(100),
    description TEXT,
    location VARCHAR(150),
    district VARCHAR(50),
    website VARCHAR(200),
    recognition_status VARCHAR(50) NOT NULL DEFAULT 'UNKNOWN',
    verification_notes TEXT,
    verified_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS internships (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    required_skills TEXT,
    location VARCHAR(150),
    work_arrangement VARCHAR(50) NOT NULL DEFAULT 'HYBRID',
    duration_weeks INT NOT NULL DEFAULT 24,
    stipend_monthly DECIMAL(10,2) NULL,
    deadline DATE NOT NULL,
    available_positions INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_internship_company FOREIGN KEY (company_id) REFERENCES companies (id)
);

CREATE TABLE IF NOT EXISTS internship_applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    internship_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    cover_note TEXT,
    cv_document_id BIGINT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    decision_at TIMESTAMP NULL,
    decision_notes TEXT,
    CONSTRAINT fk_app_internship FOREIGN KEY (internship_id) REFERENCES internships (id),
    CONSTRAINT fk_app_student FOREIGN KEY (student_id) REFERENCES student_profiles (id),
    CONSTRAINT fk_app_cv FOREIGN KEY (cv_document_id) REFERENCES uploaded_documents (id) ON DELETE SET NULL,
    CONSTRAINT uk_student_internship UNIQUE (student_id, internship_id)
);

CREATE TABLE IF NOT EXISTS application_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_by BIGINT NOT NULL,
    notes TEXT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_app FOREIGN KEY (application_id) REFERENCES internship_applications (id) ON DELETE CASCADE,
    CONSTRAINT fk_history_user FOREIGN KEY (changed_by) REFERENCES users (id)
);

CREATE TABLE IF NOT EXISTS placements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL UNIQUE,
    student_id BIGINT NOT NULL,
    internship_id BIGINT NOT NULL,
    company_id BIGINT NOT NULL,
    coordinator_id BIGINT NULL,
    company_supervisor_id BIGINT NULL,
    start_date DATE,
    end_date DATE,
    training_objectives TEXT,
    work_arrangement VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING_APPROVAL',
    approval_notes TEXT,
    approved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_placement_app FOREIGN KEY (application_id) REFERENCES internship_applications (id),
    CONSTRAINT fk_placement_student FOREIGN KEY (student_id) REFERENCES student_profiles (id),
    CONSTRAINT fk_placement_internship FOREIGN KEY (internship_id) REFERENCES internships (id),
    CONSTRAINT fk_placement_company FOREIGN KEY (company_id) REFERENCES companies (id),
    CONSTRAINT fk_placement_coord FOREIGN KEY (coordinator_id) REFERENCES users (id),
    CONSTRAINT fk_placement_super FOREIGN KEY (company_supervisor_id) REFERENCES users (id)
);

CREATE TABLE IF NOT EXISTS training_diaries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    placement_id BIGINT NOT NULL,
    week_number INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    tasks_completed TEXT,
    skills_learned TEXT,
    challenges_solutions TEXT,
    next_week_goals TEXT,
    student_reflection TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
    submitted_at TIMESTAMP NULL,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_diary_placement FOREIGN KEY (placement_id) REFERENCES placements (id) ON DELETE CASCADE,
    CONSTRAINT uk_placement_week UNIQUE (placement_id, week_number)
);

CREATE TABLE IF NOT EXISTS diary_reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    diary_id BIGINT NOT NULL,
    reviewer_id BIGINT NOT NULL,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_review_diary FOREIGN KEY (diary_id) REFERENCES training_diaries (id) ON DELETE CASCADE,
    CONSTRAINT fk_review_user FOREIGN KEY (reviewer_id) REFERENCES users (id)
);

CREATE TABLE IF NOT EXISTS evaluations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    placement_id BIGINT NOT NULL UNIQUE,
    supervisor_id BIGINT NOT NULL,
    technical_rating INT NOT NULL,
    communication_rating INT NOT NULL,
    teamwork_rating INT NOT NULL,
    professionalism_rating INT NOT NULL,
    learning_rating INT NOT NULL,
    feedback TEXT,
    evaluation_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_eval_placement FOREIGN KEY (placement_id) REFERENCES placements (id) ON DELETE CASCADE,
    CONSTRAINT fk_eval_super FOREIGN KEY (supervisor_id) REFERENCES users (id)
);

CREATE TABLE IF NOT EXISTS ai_analyses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    internship_id BIGINT NULL,
    cv_document_id BIGINT NULL,
    analysis_type VARCHAR(50) NOT NULL,
    matched_skills_json TEXT,
    missing_skills_json TEXT,
    relevant_projects_json TEXT,
    suggested_improvements_json TEXT,
    learning_tasks_json TEXT,
    limitations_json TEXT,
    model_used VARCHAR(100),
    is_mock BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ai_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_ai_internship FOREIGN KEY (internship_id) REFERENCES internships (id) ON DELETE SET NULL,
    CONSTRAINT fk_ai_doc FOREIGN KEY (cv_document_id) REFERENCES uploaded_documents (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    link VARCHAR(255),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_recipient FOREIGN KEY (recipient_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id BIGINT NULL,
    details TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
);

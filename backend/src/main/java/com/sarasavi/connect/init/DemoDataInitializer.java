package com.sarasavi.connect.init;

import com.sarasavi.connect.model.*;
import com.sarasavi.connect.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class DemoDataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataInitializer.class);

    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final CompanyRepository companyRepository;
    private final InternshipRepository internshipRepository;
    private final InternshipApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository historyRepository;
    private final PlacementRepository placementRepository;
    private final TrainingDiaryRepository diaryRepository;
    private final DiaryReviewRepository reviewRepository;
    private final EvaluationRepository evaluationRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoDataInitializer(
            UserRepository userRepository,
            StudentProfileRepository profileRepository,
            CompanyRepository companyRepository,
            InternshipRepository internshipRepository,
            InternshipApplicationRepository applicationRepository,
            ApplicationStatusHistoryRepository historyRepository,
            PlacementRepository placementRepository,
            TrainingDiaryRepository diaryRepository,
            DiaryReviewRepository reviewRepository,
            EvaluationRepository evaluationRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.companyRepository = companyRepository;
        this.internshipRepository = internshipRepository;
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
        this.placementRepository = placementRepository;
        this.diaryRepository = diaryRepository;
        this.reviewRepository = reviewRepository;
        this.evaluationRepository = evaluationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        log.info("Checking and bootstrapping demonstration accounts and data...");

        // 1. Companies
        Company lankaCloud = companyRepository.findById(1L).orElseGet(() -> {
            Company c = new Company();
            c.setName("Lanka Cloud Innovations (Pvt) Ltd [Fictional]");
            c.setIndustry("Software & Cloud Engineering");
            c.setDescription("Leading fictional enterprise software consulting house in Colombo specializing in distributed systems and cloud native architectures.");
            c.setLocation("Orion City, Colombo 09");
            c.setDistrict("Colombo");
            c.setWebsite("https://fictional-lankacloud.lk");
            c.setRecognitionStatus(RecognitionStatus.PENDING_VERIFICATION);
            c.setVerificationNotes("Curriculum submitted for annual institutional verification.");
            return companyRepository.save(c);
        });

        Company ceylonDigital = companyRepository.findById(2L).orElseGet(() -> {
            Company c = new Company();
            c.setName("Ceylon Digital Labs [Fictional]");
            c.setIndustry("FinTech & AI Solutions");
            c.setDescription("Fictional engineering firm developing digital banking microservices and data pipelines for south Asian financial hubs.");
            c.setLocation("Kandy Technology Park, Kandy");
            c.setDistrict("Kandy");
            c.setWebsite("https://fictional-ceylondigital.lk");
            c.setRecognitionStatus(RecognitionStatus.VERIFIED);
            c.setVerificationNotes("Fully accredited training partner for undergraduate software internships.");
            c.setVerifiedAt(LocalDateTime.now().minusMonths(6));
            return companyRepository.save(c);
        });

        Company ruhunaSoft = companyRepository.findById(3L).orElseGet(() -> {
            Company c = new Company();
            c.setName("Ruhuna Software Solutions [Fictional]");
            c.setIndustry("Mobile & Embedded IoT Systems");
            c.setDescription("Fictional regional engineering incubator developing smart agriculture solutions and mobile applications.");
            c.setLocation("Karapitiya Road, Galle");
            c.setDistrict("Galle");
            c.setWebsite("https://fictional-ruhunasoft.lk");
            c.setRecognitionStatus(RecognitionStatus.UNKNOWN);
            c.setVerificationNotes("Self-registered partner organization. Formal inspection pending.");
            return companyRepository.save(c);
        });

        // 2. Demonstration Users
        User adminUser = userRepository.findByEmail("admin@sarasavi.lk").orElseGet(() -> {
            User u = new User("admin@sarasavi.lk", passwordEncoder.encode("Password123!"), "Prof. K. L. Wickramasinghe", Role.ADMIN);
            return userRepository.save(u);
        });

        User coordinatorUser = userRepository.findByEmail("coordinator@sarasavi.lk").orElseGet(() -> {
            User u = new User("coordinator@sarasavi.lk", passwordEncoder.encode("Password123!"), "Dr. Nayana Fernando", Role.COORDINATOR);
            return userRepository.save(u);
        });

        User supervisorUser = userRepository.findByEmail("supervisor@lankatech.lk").orElseGet(() -> {
            User u = new User("supervisor@lankatech.lk", passwordEncoder.encode("Password123!"), "Eng. Nuwan Bandara", Role.COMPANY_SUPERVISOR);
            u.setCompanyId(lankaCloud.getId());
            return userRepository.save(u);
        });

        User studentUser = userRepository.findByEmail("student@sarasavi.lk").orElseGet(() -> {
            User u = new User("student@sarasavi.lk", passwordEncoder.encode("Password123!"), "Nimal Silva", Role.STUDENT);
            return userRepository.save(u);
        });

        // 3. Student Profile
        StudentProfile studentProfile = profileRepository.findByUserId(studentUser.getId()).orElseGet(() -> {
            StudentProfile sp = new StudentProfile();
            sp.setUser(studentUser);
            sp.setStudentId("SAR-2026-0001");
            sp.setFullName("Nimal Silva");
            sp.setEmail("student@sarasavi.lk");
            sp.setPhone("0771234567");
            sp.setNic("200313501234");
            sp.setInstitute("Faculty of Information Technology");
            sp.setProgram("BSc (Hons) in Software Engineering");
            sp.setStudyYear("Year 3 - Semester 1");
            sp.setDistrict("Colombo");
            sp.setProvince("Western");
            sp.setPreferredRole("Associate Full-Stack Developer");
            sp.setWorkArrangementPreference(WorkArrangement.HYBRID);
            sp.setAvailableDate(LocalDate.now().plusWeeks(1));
            sp.setRequiredDurationWeeks(24);
            sp.setSkills("Java, Spring Boot, React, JavaScript, MySQL, REST APIs, Git, Docker");
            sp.setPortfolioLinks("https://github.com/nimalsilva-demo, https://nimalsilva.dev");
            sp.setProfileCompleted(true);
            return profileRepository.save(sp);
        });

        // Additional fictional student
        User student2 = userRepository.findByEmail("sanduni@sarasavi.lk").orElseGet(() -> {
            User u = new User("sanduni@sarasavi.lk", passwordEncoder.encode("Password123!"), "Sanduni Perera", Role.STUDENT);
            u = userRepository.save(u);
            StudentProfile sp = new StudentProfile();
            sp.setUser(u);
            sp.setStudentId("SAR-2026-0002");
            sp.setFullName("Sanduni Perera");
            sp.setEmail("sanduni@sarasavi.lk");
            sp.setPhone("0719876543");
            sp.setNic("200458904321");
            sp.setInstitute("Faculty of Applied Sciences");
            sp.setProgram("BSc (Hons) in Data Science");
            sp.setStudyYear("Year 3 - Semester 2");
            sp.setDistrict("Kandy");
            sp.setProvince("Central");
            sp.setPreferredRole("Data Engineering Intern");
            sp.setWorkArrangementPreference(WorkArrangement.REMOTE);
            sp.setSkills("Python, SQL, PostgreSQL, Pandas, Tableau, Machine Learning");
            sp.setProfileCompleted(true);
            profileRepository.save(sp);
            return u;
        });

        // 4. Opportunities
        Internship fullstackRole = internshipRepository.findById(1L).orElseGet(() -> {
            Internship i = new Internship();
            i.setCompany(lankaCloud);
            i.setTitle("Associate Full-Stack Trainee (Spring Boot & React)");
            i.setDescription("6-month intensive industrial placement focusing on enterprise web engineering. You will collaborate with senior tech leads to develop scalable REST endpoints in Spring Boot and modern reactive front-ends in React.");
            i.setRequiredSkills("Java, Spring Boot, React, JavaScript, MySQL, REST APIs, Git");
            i.setLocation("Orion City, Colombo 09");
            i.setWorkArrangement(WorkArrangement.HYBRID);
            i.setDurationWeeks(24);
            i.setStipendMonthly(new BigDecimal("45000.00"));
            i.setDeadline(LocalDate.now().plusMonths(3));
            i.setAvailablePositions(3);
            i.setStatus(InternshipStatus.OPEN);
            return internshipRepository.save(i);
        });

        Internship cloudDevOpsRole = internshipRepository.findById(2L).orElseGet(() -> {
            Internship i = new Internship();
            i.setCompany(lankaCloud);
            i.setTitle("Junior Cloud & DevOps Trainee");
            i.setDescription("Hands-on exposure to Docker containerization, Kubernetes clusters, Linux orchestration, and AWS/GCP cloud deployments for distributed architectures.");
            i.setRequiredSkills("Docker, Linux, AWS, Git, Bash, CI/CD");
            i.setLocation("Orion City, Colombo 09");
            i.setWorkArrangement(WorkArrangement.REMOTE);
            i.setDurationWeeks(24);
            i.setStipendMonthly(new BigDecimal("40000.00"));
            i.setDeadline(LocalDate.now().plusMonths(2));
            i.setAvailablePositions(2);
            i.setStatus(InternshipStatus.OPEN);
            return internshipRepository.save(i);
        });

        Internship dataRole = internshipRepository.findById(3L).orElseGet(() -> {
            Internship i = new Internship();
            i.setCompany(ceylonDigital);
            i.setTitle("Data Engineering & Analytics Intern");
            i.setDescription("Join our central analytics unit building real-time data ingestion pipelines, SQL data warehouses, and automated reporting dashboards for enterprise clients.");
            i.setRequiredSkills("Python, SQL, PostgreSQL, Data Warehousing, PowerBI, Git");
            i.setLocation("Kandy Technology Park, Kandy");
            i.setWorkArrangement(WorkArrangement.HYBRID);
            i.setDurationWeeks(24);
            i.setStipendMonthly(new BigDecimal("50000.00"));
            i.setDeadline(LocalDate.now().plusMonths(1));
            i.setAvailablePositions(2);
            i.setStatus(InternshipStatus.OPEN);
            return internshipRepository.save(i);
        });

        Internship mobileRole = internshipRepository.findById(4L).orElseGet(() -> {
            Internship i = new Internship();
            i.setCompany(ruhunaSoft);
            i.setTitle("Mobile App Development Trainee (React Native / Flutter)");
            i.setDescription("Design and build intuitive mobile experiences for cross-platform apps connecting to IoT hardware and microservices.");
            i.setRequiredSkills("React Native, Flutter, JavaScript, Mobile UI/UX, REST APIs");
            i.setLocation("Karapitiya Road, Galle");
            i.setWorkArrangement(WorkArrangement.ONSITE);
            i.setDurationWeeks(24);
            i.setStipendMonthly(new BigDecimal("35000.00"));
            i.setDeadline(LocalDate.now().plusMonths(4));
            i.setAvailablePositions(1);
            i.setStatus(InternshipStatus.OPEN);
            return internshipRepository.save(i);
        });

        // 5. Sample Active Placement for Student (Nimal Silva)
        if (!placementRepository.existsByStudentIdAndStatusIn(studentProfile.getId(), java.util.List.of(PlacementStatus.ACTIVE))) {
            InternshipApplication app = new InternshipApplication();
            app.setInternship(fullstackRole);
            app.setStudent(studentProfile);
            app.setCoverNote("Excited to contribute to Lanka Cloud Innovations' enterprise systems with my background in Java and React.");
            app.setStatus(ApplicationStatus.OFFERED);
            app.setAppliedAt(LocalDateTime.now().minusWeeks(4));
            app.setDecisionAt(LocalDateTime.now().minusWeeks(3));
            app.setDecisionNotes("Candidate demonstrated strong OOP and React fundamentals during technical interview.");
            app = applicationRepository.save(app);

            ApplicationStatusHistory h1 = new ApplicationStatusHistory(app, null, ApplicationStatus.SUBMITTED, studentUser, "Application submitted");
            ApplicationStatusHistory h2 = new ApplicationStatusHistory(app, ApplicationStatus.SUBMITTED, ApplicationStatus.OFFERED, supervisorUser, "Interview successful; offer extended");
            historyRepository.save(h1);
            historyRepository.save(h2);

            Placement placement = new Placement();
            placement.setApplication(app);
            placement.setStudent(studentProfile);
            placement.setInternship(fullstackRole);
            placement.setCompany(lankaCloud);
            placement.setCoordinator(coordinatorUser);
            placement.setCompanySupervisor(supervisorUser);
            placement.setStartDate(LocalDate.now().minusWeeks(3));
            placement.setEndDate(LocalDate.now().plusWeeks(21));
            placement.setTrainingObjectives("Master Spring Boot microservices, security protocols, React state architecture, and enterprise software lifecycle.");
            placement.setWorkArrangement(WorkArrangement.HYBRID);
            placement.setStatus(PlacementStatus.ACTIVE);
            placement.setApprovalNotes("Curriculum, supervisor alignment, and working hours verified by Industrial Training Coordinator.");
            placement.setApprovedAt(LocalDateTime.now().minusWeeks(3));
            placement = placementRepository.save(placement);

            // Sample Week 1 Diary (Approved)
            TrainingDiary diary1 = new TrainingDiary();
            diary1.setPlacement(placement);
            diary1.setWeekNumber(1);
            diary1.setStartDate(LocalDate.now().minusWeeks(3));
            diary1.setEndDate(LocalDate.now().minusWeeks(2).minusDays(1));
            diary1.setTasksCompleted("• Attended engineering team onboarding and security compliance briefing.\n• Set up local development environment with IntelliJ IDEA, Docker Desktop, and MySQL.\n• Cloned core repositories and executed Maven build test suites.");
            diary1.setSkillsLearned("• Git workflow branching strategies (Gitflow).\n• Team Jira sprint planning and daily standup protocols.\n• Docker container networking basics.");
            diary1.setChallengesSolutions("• Encountered local port conflict on port 3306 with an existing MySQL daemon. Solved by binding dockerized MySQL to an isolated internal port.");
            diary1.setNextWeekGoals("• Begin implementing user authentication module with Spring Security.\n• Write initial unit tests using JUnit 5 and Mockito.");
            diary1.setStudentReflection("The onboarding was comprehensive and helped demystify enterprise project setup. Looking forward to writing production code next week.");
            diary1.setStatus(DiaryStatus.APPROVED);
            diary1.setSubmittedAt(LocalDateTime.now().minusWeeks(2).minusDays(2));
            diary1.setReviewedAt(LocalDateTime.now().minusWeeks(2));
            diary1 = diaryRepository.save(diary1);

            DiaryReview rev1 = new DiaryReview(diary1, supervisorUser, DiaryStatus.SUBMITTED, DiaryStatus.APPROVED, "Excellent start Nimal. Good initiative in resolving your port conflict independently.");
            reviewRepository.save(rev1);

            // Sample Week 2 Diary (Submitted, pending review)
            TrainingDiary diary2 = new TrainingDiary();
            diary2.setPlacement(placement);
            diary2.setWeekNumber(2);
            diary2.setStartDate(LocalDate.now().minusWeeks(2));
            diary2.setEndDate(LocalDate.now().minusWeeks(1).minusDays(1));
            diary2.setTasksCompleted("• Developed RESTful endpoints for student profile management.\n• Integrated Jakarta Bean Validation for payload constraints.\n• Created integration tests verifying HTTP status codes.");
            diary2.setSkillsLearned("• Spring Boot ControllerAdvice for centralized exception mapping.\n• JPA query optimization using joins.\n• JWT token generation and claims parsing.");
            diary2.setChallengesSolutions("• Handling cyclic JSON serialization between parent-child entities. Solved using DTO projections rather than direct entity exposure.");
            diary2.setNextWeekGoals("• Connect React front-end forms with backend API.\n• Implement role-based route guards in React.");
            diary2.setStudentReflection("Building clean RESTful APIs gave me a much deeper appreciation for robust error handling and API contract consistency.");
            diary2.setStatus(DiaryStatus.SUBMITTED);
            diary2.setSubmittedAt(LocalDateTime.now().minusDays(2));
            diaryRepository.save(diary2);
        }

        log.info("Sarasavi Connect demonstration data initialization complete.");
    }
}

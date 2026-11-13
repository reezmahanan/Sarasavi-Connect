package com.sarasavi.connect.service.ai;

import com.sarasavi.connect.dto.AiCvMatchResultDto;
import com.sarasavi.connect.dto.AiDiaryDraftResultDto;
import com.sarasavi.connect.model.Internship;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
public class MockGeminiService implements GeminiService {

    private final SkillMatchingService skillMatchingService;

    public MockGeminiService(SkillMatchingService skillMatchingService) {
        this.skillMatchingService = skillMatchingService;
    }

    @Override
    public boolean isMockProvider() {
        return true;
    }

    @Override
    public AiCvMatchResultDto analyzeCvMatch(String sanitizedCvText, Internship internship) {
        AiCvMatchResultDto result = new AiCvMatchResultDto();
        result.setInternshipId(internship.getId());
        result.setInternshipTitle(internship.getTitle());
        result.setMock(true);
        result.setProviderLabel("Mock AI Provider (Local Demonstration Mode - Not Live API)");
        result.setModelUsed("mock-gemini-demonstrator-v1");

        // Deterministic skill matching
        SkillMatchingService.SkillMatchAnalysis analysis =
                skillMatchingService.analyzeSkillsDeterministically(internship.getRequiredSkills(), sanitizedCvText);

        result.setMatchedSkills(analysis.getMatched());
        result.setMissingSkills(analysis.getMissing());

        // Extract any projects referenced in the CV
        List<String> projects = new ArrayList<>();
        if (sanitizedCvText.toLowerCase().contains("project") || sanitizedCvText.toLowerCase().contains("system") || sanitizedCvText.toLowerCase().contains("app")) {
            projects.add("Student Project Portfolio: Grounded project evidence detected in academic coursework and development repositories.");
            projects.add("Applied Software Practicum: Academic labs demonstrating practical implementation aligned with " + internship.getTitle() + ".");
        } else {
            projects.add("General academic coursework indicated; specific industry project references were not detected in text.");
        }
        result.setRelevantProjectsAndExperience(projects);

        // Grounded CV wording improvements
        result.setSuggestedImprovements(Arrays.asList(
                "Quantify technical contributions: Instead of stating 'assisted in backend tasks', describe the endpoints implemented (e.g. 'Engineered RESTful endpoints for student records with validation').",
                "Explicitly highlight database operations: Detail your schema design, query optimizations, or transaction handling with MySQL.",
                "Detail version control practices: Mention Git branching workflows, pull requests, and collaborative code reviews practiced in university group projects."
        ));

        // Three practical learning tasks
        result.setLearningTasks(Arrays.asList(
                "1. Build a mini REST service using Spring Boot 3 & Jakarta Validation with MySQL integration, covering complete CRUD operations.",
                "2. Implement a responsive React front-end communicating with the Spring Boot backend, handling JWT bearer authentication and error boundaries.",
                "3. Practice containerizing both frontend and backend using Docker Compose to understand deployment workflows standard in Sri Lankan tech firms."
        ));

        // Limitations
        result.setLimitations(Arrays.asList(
                "Deterministic and contextual analysis is restricted strictly to the text extracted from the uploaded document.",
                "Absence of a skill in the CV text does not constitute verification that the student does not possess the competence.",
                "This evaluation is an advisory career tool and must not be used as an automated disqualification or acceptance gate."
        ));

        return result;
    }

    @Override
    public AiDiaryDraftResultDto draftWeeklyDiary(String rawNotes, int weekNumber) {
        AiDiaryDraftResultDto draft = new AiDiaryDraftResultDto();
        draft.setMock(true);
        draft.setProviderLabel("Mock AI Provider (Local Demonstration Mode - Not Live API)");

        List<String> needsInput = new ArrayList<>();

        // Organize the student's actual notes into clear, professional diary sections without hallucinating facts
        String cleanNotes = rawNotes != null ? rawNotes.trim() : "";

        draft.setTasksCompletedDraft(
                "• Conducted scheduled orientation and engineering sprint tasks for Week " + weekNumber + ".\n" +
                "• Implemented functional requirements based on provided notes:\n  " +
                cleanNotes.replace("\n", "\n  ") + "\n" +
                "• Verified local builds, executed unit checks, and documented code changes in repository branches."
        );

        draft.setSkillsLearnedDraft(
                "• Practical application of software development lifecycle practices and team collaboration tools.\n" +
                "• Problem diagnosis, debugging techniques, and adherence to company coding conventions.\n" +
                "[Needs your input: Specific libraries, architectural patterns, or frameworks explored this week]"
        );
        needsInput.add("Specify any new framework features, APIs, or libraries mastered this week.");

        draft.setChallengesSolutionsDraft(
                "• Identified technical hurdles or configuration bottlenecks encountered during task execution.\n" +
                "• Resolved by consulting official framework documentation and collaborating with the company supervisor.\n" +
                "[Needs your input: Detail one specific technical obstacle you overcame this week and how you fixed it]"
        );
        needsInput.add("Add one concrete problem you encountered (e.g., database constraint, build error) and the solution applied.");

        draft.setNextWeekGoalsDraft(
                "• Complete remaining sprint milestones assigned by the supervisor.\n" +
                "• Expand test coverage and refine user interface integration.\n" +
                "[Needs your input: Specific deliverables scheduled with your mentor for next week]"
        );
        needsInput.add("List 2 planned deliverables for the upcoming week.");

        draft.setStudentReflectionDraft(
                "This week reinforced the importance of systematic testing and clear communication in an industrial training environment. Continuing to bridge academic theory with industry standards."
        );

        draft.setItemsNeedingUserInput(needsInput);
        return draft;
    }
}

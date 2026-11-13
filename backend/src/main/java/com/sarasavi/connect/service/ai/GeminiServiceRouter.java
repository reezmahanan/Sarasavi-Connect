package com.sarasavi.connect.service.ai;

import com.sarasavi.connect.dto.AiCvMatchResultDto;
import com.sarasavi.connect.dto.AiDiaryDraftResultDto;
import com.sarasavi.connect.model.Internship;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

@Service
@Primary
public class GeminiServiceRouter implements GeminiService {

    private final LiveGeminiService liveService;
    private final MockGeminiService mockService;

    @Value("${app.gemini.mock-mode:true}")
    private boolean mockMode;

    public GeminiServiceRouter(LiveGeminiService liveService, MockGeminiService mockService) {
        this.liveService = liveService;
        this.mockService = mockService;
    }

    private GeminiService getActiveService() {
        if (!mockMode && liveService.isConfigured()) {
            return liveService;
        }
        return mockService;
    }

    @Override
    public boolean isMockProvider() {
        return getActiveService().isMockProvider();
    }

    @Override
    public AiCvMatchResultDto analyzeCvMatch(String sanitizedCvText, Internship internship) {
        return getActiveService().analyzeCvMatch(sanitizedCvText, internship);
    }

    @Override
    public AiDiaryDraftResultDto draftWeeklyDiary(String rawNotes, int weekNumber) {
        return getActiveService().draftWeeklyDiary(rawNotes, weekNumber);
    }
}

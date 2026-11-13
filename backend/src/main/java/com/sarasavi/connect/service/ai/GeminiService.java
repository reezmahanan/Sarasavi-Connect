package com.sarasavi.connect.service.ai;

import com.sarasavi.connect.dto.AiCvMatchResultDto;
import com.sarasavi.connect.dto.AiDiaryDraftResultDto;
import com.sarasavi.connect.model.Internship;

public interface GeminiService {
    AiCvMatchResultDto analyzeCvMatch(String sanitizedCvText, Internship internship);
    AiDiaryDraftResultDto draftWeeklyDiary(String rawNotes, int weekNumber);
    boolean isMockProvider();
}

package com.sarasavi.connect.service.ai;

import com.sarasavi.connect.dto.AiCvMatchResultDto.MissingSkillItem;
import com.sarasavi.connect.dto.AiCvMatchResultDto.SkillMatchItem;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class SkillMatchingService {

    public static class SkillMatchAnalysis {
        private final List<SkillMatchItem> matched = new ArrayList<>();
        private final List<MissingSkillItem> missing = new ArrayList<>();

        public List<SkillMatchItem> getMatched() { return matched; }
        public List<MissingSkillItem> getMissing() { return missing; }
    }

    public SkillMatchAnalysis analyzeSkillsDeterministically(String requiredSkillsStr, String cvText) {
        SkillMatchAnalysis analysis = new SkillMatchAnalysis();
        if (requiredSkillsStr == null || requiredSkillsStr.isBlank()) {
            return analysis;
        }

        String[] requiredTokens = requiredSkillsStr.split("[,;\\n]+");
        String lowerCv = cvText != null ? cvText.toLowerCase() : "";

        for (String reqRaw : requiredTokens) {
            String skill = reqRaw.trim();
            if (skill.isEmpty()) continue;

            String normalizedSkill = normalizeSkill(skill);
            Pattern pattern = Pattern.compile("\\b" + Pattern.quote(normalizedSkill) + "\\b", Pattern.CASE_INSENSITIVE);
            Matcher matcher = pattern.matcher(lowerCv);

            if (matcher.find()) {
                int start = Math.max(0, matcher.start() - 40);
                int end = Math.min(cvText.length(), matcher.end() + 50);
                String snippet = cvText.substring(start, end).replace("\n", " ").trim();
                analysis.getMatched().add(new SkillMatchItem(skill, "Found in CV context: \"..." + snippet + "...\""));
            } else {
                analysis.getMissing().add(new MissingSkillItem(skill,
                        "Not explicitly mentioned in the provided CV document. This is not proof of lack of capability, but additional coursework or project evidence is recommended."));
            }
        }

        return analysis;
    }

    public String normalizeSkill(String skill) {
        if (skill == null) return "";
        String s = skill.trim().toLowerCase();
        s = s.replace("react.js", "react");
        s = s.replace("node.js", "node");
        s = s.replace("vue.js", "vue");
        return s;
    }
}

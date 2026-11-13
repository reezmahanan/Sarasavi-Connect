package com.sarasavi.connect.service.ai;

import org.springframework.stereotype.Service;

import java.util.regex.Pattern;

@Service
public class PiiRedactionService {

    // Regex for Email
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
            Pattern.CASE_INSENSITIVE
    );

    // Regex for Sri Lankan phone numbers: e.g. +94 77 1234567, 0771234567, 071-9876543, 0112345678
    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "(?:\\+94|0094|0)(?:\\s*|[-])?(?:7[0-9]|11|21|23|24|25|26|27|31|32|33|34|35|36|37|38|41|45|47|51|52|54|55|57|63|65|66|67|81|91)(?:\\s*|[-])?[0-9]{7}\\b"
    );

    // Regex for Sri Lankan NIC: 9 digits followed by V or X (old format) or 12 digits (new format)
    private static final Pattern NIC_PATTERN = Pattern.compile(
            "\\b(?:[0-9]{9}[vVxX]|[12][90][0-9]{10})\\b"
    );

    // Common Sri Lankan address keywords
    private static final Pattern ADDRESS_LINE_PATTERN = Pattern.compile(
            "(?i)\\b(?:No\\.?\\s*\\d+[/\\d]*|Road|Mawatha|Lane|Street|Avenue|Waté|Gedara|Estate|Nagar)\\b[^,\\n]{3,40}(?:,[^,\\n]{2,30})*"
    );

    public String redactPii(String rawText) {
        if (rawText == null || rawText.isBlank()) {
            return "";
        }

        String result = rawText;
        result = EMAIL_PATTERN.matcher(result).replaceAll("[EMAIL_REDACTED]");
        result = PHONE_PATTERN.matcher(result).replaceAll("[PHONE_REDACTED]");
        result = NIC_PATTERN.matcher(result).replaceAll("[NIC_REDACTED]");
        result = ADDRESS_LINE_PATTERN.matcher(result).replaceAll("[ADDRESS_REDACTED]");

        return result;
    }
}

package com.project.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.project.dto.SolutionAnalysisResponse;
import com.project.model.Problem;

@Service
public class SolutionAnalysisService {

	private static final String OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

	private final RestTemplate restTemplate = new RestTemplate();
	private final ObjectMapper objectMapper = new ObjectMapper();

	@Value("${openrouter.api.key:}")
	private String openRouterApiKey;

	@Value("${openrouter.model:openrouter/free}")
	private String openRouterModel;

	public SolutionAnalysisResponse analyzeSolution(Problem problem, String code, String language) {
		if (openRouterApiKey == null || openRouterApiKey.isBlank()) {
			throw new ResponseStatusException(
					HttpStatus.INTERNAL_SERVER_ERROR,
					"AI analysis is not configured on the server.");
		}

		try {
			Map<String, Object> requestBody = new HashMap<>();
			requestBody.put("model", openRouterModel);
			requestBody.put("temperature", 0.2);
			requestBody.put("max_tokens", 1500);
			requestBody.put("messages", List.of(
					Map.of(
							"role", "system",
							"content",
							"You review coding solutions and return ONLY valid JSON with these exact keys: timeComplexity, spaceComplexity, algorithm, improvements."),
					Map.of(
							"role", "user",
							"content", buildPrompt(problem, code, language))));

			HttpHeaders headers = new HttpHeaders();
			headers.setContentType(MediaType.APPLICATION_JSON);
			headers.setBearerAuth(openRouterApiKey);
			headers.set("HTTP-Referer", "http://localhost:5173");
			headers.set("X-Title", "Code Platform");

			HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
			ResponseEntity<Map> response = restTemplate.exchange(
					OPENROUTER_URL,
					HttpMethod.POST,
					request,
					Map.class);

			String outputText = extractOutputText(response.getBody());

			if (outputText == null || outputText.isBlank()) {
				throw new RuntimeException("OpenRouter returned an empty response.");
			}

			SolutionAnalysisResponse parsedResponse = tryParseAnalysisResponse(outputText);
			if (parsedResponse != null) {
				return parsedResponse;
			}

			return parseFallbackResponse(outputText);
		} catch (HttpStatusCodeException e) {
			if (e.getStatusCode().value() == 503) {
				throw new ResponseStatusException(
						HttpStatus.SERVICE_UNAVAILABLE,
						"AI analysis is temporarily unavailable. Please try again in a moment.",
						e);
			}

			if (e.getStatusCode().value() == 429) {
				throw new ResponseStatusException(
						HttpStatus.TOO_MANY_REQUESTS,
						"AI analysis is rate limited right now. Please try again shortly.",
						e);
			}

			throw new ResponseStatusException(
					HttpStatus.valueOf(e.getStatusCode().value()),
					"AI analysis request failed.",
					e);
		} catch (ResponseStatusException e) {
			throw e;
		} catch (Exception e) {
			throw new ResponseStatusException(
					HttpStatus.INTERNAL_SERVER_ERROR,
					"Failed to generate analysis.",
					e);
		}
	}

	private String buildPrompt(Problem problem, String code, String language) {
		return """
				Keep the explanation simple for a beginner.
				Use short paragraphs and plain text values.

				Problem title: %s
				Problem difficulty: %s
				Problem description:
				%s

				Code language: %s
				Code:
				%s
				""".formatted(
				safe(problem.getTitle()),
				safe(problem.getDifficulty()),
				safe(problem.getDescription()),
				safe(language),
				safe(code));
	}

	// Reads the text content from OpenRouter's response shape.
	private String extractOutputText(Map<String, Object> responseBody) {
		if (responseBody == null) {
			return null;
		}

		Object choices = responseBody.get("choices");
		if (!(choices instanceof List<?> choiceList) || choiceList.isEmpty()) {
			return null;
		}

		Object firstChoice = choiceList.get(0);
		if (!(firstChoice instanceof Map<?, ?> choiceMap)) {
			return null;
		}

		Object message = choiceMap.get("message");
		if (!(message instanceof Map<?, ?> messageMap)) {
			return null;
		}

		Object content = messageMap.get("content");
		if (content instanceof String contentText) {
			return contentText;
		}

		if (content instanceof List<?> contentParts) {
			StringBuilder text = new StringBuilder();

			for (Object part : contentParts) {
				if (!(part instanceof Map<?, ?> partMap)) {
					continue;
				}

				Object partText = partMap.get("text");
				if (partText != null) {
					if (!text.isEmpty()) {
						text.append("\n");
					}
					text.append(partText.toString());
				}
			}

			return text.isEmpty() ? null : text.toString();
		}

		return content == null ? null : content.toString();
	}

	// Uses readable fallback parsing if the model does not return valid JSON.
	private SolutionAnalysisResponse parseFallbackResponse(String outputText) {
		String cleaned = cleanupResponse(outputText);

		SolutionAnalysisResponse fallback = new SolutionAnalysisResponse();
		fallback.setTimeComplexity(extractSection(cleaned, "Time complexity", "Not available"));
		fallback.setSpaceComplexity(extractSection(cleaned, "Space complexity", "Not available"));
		fallback.setAlgorithm(extractSection(cleaned, "Algorithm", cleaned));
		fallback.setImprovements(extractSection(
				cleaned,
				"Improvements",
				"The AI response was not valid JSON, so the raw analysis is shown above."));
		return fallback;
	}

	// then try to recover an embedded JSON object.
	private SolutionAnalysisResponse tryParseAnalysisResponse(String outputText) {
		String cleaned = cleanupResponse(outputText);

		try {
			return objectMapper.readValue(cleaned, SolutionAnalysisResponse.class);
		} catch (Exception ignored) {
			// Try extracting an embedded JSON object when the model adds wrappers or commentary.
		}

		String embeddedJson = extractJsonObject(cleaned);
		if (embeddedJson == null) {
			return null;
		}

		try {
			return objectMapper.readValue(embeddedJson, SolutionAnalysisResponse.class);
		} catch (Exception ignored) {
			return null;
		}
	}

	private String cleanupResponse(String outputText) {
		if (outputText == null) {
			return "";
		}

		return outputText
				.replace("```json", "")
				.replace("```", "")
				.replace("\r", "")
				.trim();
	}

	private String extractJsonObject(String text) {
		int start = text.indexOf('{');
		if (start < 0) {
			return null;
		}

		int depth = 0;
		boolean inString = false;
		boolean escaped = false;

		for (int index = start; index < text.length(); index++) {
			char currentChar = text.charAt(index);

			if (escaped) {
				escaped = false;
				continue;
			}

			if (currentChar == '\\') {
				escaped = true;
				continue;
			}

			if (currentChar == '"') {
				inString = !inString;
				continue;
			}

			if (inString) {
				continue;
			}

			if (currentChar == '{') {
				depth++;
			} else if (currentChar == '}') {
				depth--;
				if (depth == 0) {
					return text.substring(start, index + 1).trim();
				}
			}
		}

		return null;
	}

	// plain text when JSON parsing fails.
	private String extractSection(String text, String label, String fallbackValue) {
		String patternText = "(?is)" + Pattern.quote(label) + "\\s*:\\s*(.+?)(?=\\n\\s*(?:Time complexity|Space complexity|Algorithm|Improvements)\\s*:|$)";
		Matcher matcher = Pattern.compile(patternText).matcher(text);

		if (matcher.find()) {
			String value = matcher.group(1).trim();
			if (!value.isEmpty()) {
				return value;
			}
		}

		return fallbackValue;
	}

	private String safe(String value) {
		return value == null ? "" : value;
	}
}

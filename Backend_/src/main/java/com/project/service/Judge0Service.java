package com.project.service;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class Judge0Service {

	private static final String JUDGE0_URL =
			"https://ce.judge0.com/submissions?base64_encoded=true&wait=true";

	private static final int JAVA_LANGUAGE_ID = 62;
	private static final int PYTHON_LANGUAGE_ID = 71;

	private final RestTemplate restTemplate = new RestTemplate();

	public Map<String, String> run(String code, String language, String input) {
		Map<String, String> result = new HashMap<>();

		try {
			Map<String, Object> response = submit(code, getLanguageId(language), input);

			if (response == null) {
				result.put("message", "No response from Judge0");
				return result;
			}

			String statusDescription = getStatusDescription(response);
			String stdout = decodeOutput(response, "stdout");
			String stderr = decodeOutput(response, "stderr");
			String compileOutput = decodeOutput(response, "compile_output");
			String message = response.get("message") != null
					? response.get("message").toString()
					: null;

			if ("Compilation Error".equalsIgnoreCase(statusDescription)) {
				result.put("compile_output", safe(compileOutput));
				return result;
			}

			if (statusDescription.toLowerCase().contains("runtime error")) {
				result.put("stderr", safe(stderr));
				return result;
			}

			if ("Time Limit Exceeded".equalsIgnoreCase(statusDescription)) {
				result.put("stderr", "Time Limit Exceeded");
				return result;
			}

			if ("Memory Limit Exceeded".equalsIgnoreCase(statusDescription)) {
				result.put("stderr", "Memory Limit Exceeded");
				return result;
			}

			if (message != null) {
				result.put("message", message);
				return result;
			}

			result.put("stdout", safe(stdout));
			return result;
		} catch (Exception e) {
			result.put("message", "Internal Server Error: " + e.getMessage());
			return result;
		}
	}

	// Sends the encoded request to Judge0 and returns the raw response body.
	private Map<String, Object> submit(String code, int languageId, String input) {
		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.APPLICATION_JSON);

		Map<String, Object> body = new HashMap<>();
		body.put("source_code", encode(code));
		body.put("language_id", languageId);
		body.put("stdin", encode(input));

		HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

		ResponseEntity<Map> response = restTemplate.exchange(
				JUDGE0_URL,
				HttpMethod.POST,
				request,
				Map.class);

		return response.getBody();
	}

	private int getLanguageId(String language) {
		return "python".equalsIgnoreCase(language)
				? PYTHON_LANGUAGE_ID
				: JAVA_LANGUAGE_ID;
	}

	private String getStatusDescription(Map<String, Object> response) {
		Map<String, Object> status = (Map<String, Object>) response.get("status");

		if (status == null || status.get("description") == null) {
			return "";
		}

		return status.get("description").toString();
	}

	private String decodeOutput(Map<String, Object> response, String key) {
		if (response == null || response.get(key) == null) {
			return null;
		}

		try {
			byte[] decoded = Base64.getDecoder().decode(response.get(key).toString());
			return new String(decoded, StandardCharsets.UTF_8);
		} catch (Exception e) {
			return null;
		}
	}

	private String encode(String value) {
		if (value == null) {
			return "";
		}

		return Base64.getEncoder()
				.encodeToString(value.getBytes(StandardCharsets.UTF_8));
	}

	private String safe(String value) {
		return value == null ? "" : value.trim();
	}
}




// {
//   "source_code": "your code here",
//   "language_id": 62,
//   "stdin": "input"
// }




// {
//   "stdout": "Hello World\n",
//   "stderr": null,
//   "compile_output": null,
//   "message": null,
//   "status": {
//     "id": 3,
//     "description": "Accepted"
//   },
//   "time": "0.01",
//   "memory": 10240,
//   "exit_code": 0
// }



// stdout → program output
// stderr → runtime errors
// compile_output → compilation errors
// message → extra system messages
// status → verdict
// time → execution time
// memory → memory used
// exit_code → program exit code
package com.project.service;

import java.util.Map;

import org.springframework.stereotype.Service;

import com.project.dto.CodeRunRequest;
import com.project.dto.CodeRunResponse;

@Service
public class ExecutionService {

	private final Judge0Service judge0Service;

	public ExecutionService(Judge0Service judge0Service) {
		this.judge0Service = judge0Service;
	}

	public CodeRunResponse run(CodeRunRequest request) {
		Map<String, String> result = judge0Service.run(
				request.getCode(),
				request.getLanguage(),
				request.getInput());

		if (result.containsKey("compile_output")) {
			return new CodeRunResponse("compile_error", result.get("compile_output"));
		}

		if (result.containsKey("stderr")) {
			String error = result.get("stderr");

			if (error.contains("Time Limit Exceeded")) {
				return new CodeRunResponse("tle", error);
			}

			if (error.contains("Memory Limit Exceeded")) {
				return new CodeRunResponse("mle", error);
			}

			return new CodeRunResponse("runtime_error", error);
		}

		if (result.containsKey("message")) {
			return new CodeRunResponse("error", result.get("message"));
		}

		return new CodeRunResponse("success", result.getOrDefault("stdout", ""));
	}
}

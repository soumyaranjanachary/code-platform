package com.project.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.project.dto.SolutionAnalysisRequest;
import com.project.dto.SolutionAnalysisResponse;
import com.project.dto.SubmissionDto;
import com.project.dto.SubmissionRequest;
import com.project.dto.SubmissionResultDto;
import com.project.dto.UserStatsDto;
import com.project.service.SubmissionService;

@RestController
@RequestMapping("/api/submission")
@CrossOrigin(origins = "http://localhost:5173")
public class SubmissionController {

	private final SubmissionService submissionService;

	public SubmissionController(SubmissionService submissionService) {
		this.submissionService = submissionService;
	}

	@PostMapping("/{id}")
	public SubmissionResultDto submit(@PathVariable Long id, @RequestBody SubmissionRequest request) {
		return submissionService.submit(id, request);
	}

	@PostMapping("/{id}/analysis")
	public SolutionAnalysisResponse analyzeSolution(
			@PathVariable Long id,
			@RequestBody SolutionAnalysisRequest request) {
		return submissionService.analyzeSolution(id, request);
	}

	@GetMapping("/history/{problemId}/{userId}")
	public List<SubmissionDto> getUserProblemHistory(
			@PathVariable Long problemId,
			@PathVariable Long userId) {
		return submissionService.getUserProblemHistory(problemId, userId);
	}

	@GetMapping("/user/{userId}")
	public UserStatsDto getUserStats(@PathVariable Long userId) {
		return submissionService.getUserStats(userId);
	}
}

package com.project.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.project.dto.ContestDto;
import com.project.dto.ContestLeaderboardEntryDto;
import com.project.dto.ContestSummaryDto;
import com.project.dto.SubmissionDto;
import com.project.dto.SubmissionRequest;
import com.project.dto.SubmissionResultDto;
import com.project.service.ContestService;
import com.project.service.ContestSubmissionService;

@RestController
@RequestMapping("/api/contests")
@CrossOrigin(origins = "http://localhost:5173")
public class ContestController {

	private final ContestService contestService;
	private final ContestSubmissionService contestSubmissionService;

	public ContestController(
			ContestService contestService,
			ContestSubmissionService contestSubmissionService) {
		this.contestService = contestService;
		this.contestSubmissionService = contestSubmissionService;
	}

	@PostMapping("/admin")
	public ContestDto createContest(@RequestBody ContestDto request) {
		return contestService.createContest(request);
	}

	@GetMapping
	public List<ContestSummaryDto> getContests() {
		return contestService.getContests();
	}

	@GetMapping("/upcoming")
	public List<ContestSummaryDto> getUpcomingContests() {
		return contestService.getUpcomingContests();
	}

	@GetMapping("/live")
	public List<ContestSummaryDto> getLiveContests() {
		return contestService.getLiveContests();
	}

	@GetMapping("/{id}")
	public ContestDto getContest(@PathVariable Long id) {
		return contestService.getContestById(id);
	}

	@PostMapping("/{contestId}/problems/{problemId}/submit")
	public SubmissionResultDto submitContestProblem(
			@PathVariable Long contestId,
			@PathVariable Long problemId,
			@RequestBody SubmissionRequest request) {
		return contestSubmissionService.submit(contestId, problemId, request);
	}

	@GetMapping("/{contestId}/history/{problemId}/{userId}")
	public List<SubmissionDto> getContestProblemHistory(
			@PathVariable Long contestId,
			@PathVariable Long problemId,
			@PathVariable Long userId) {
		return contestSubmissionService.getContestProblemHistory(contestId, problemId, userId);
	}

	@GetMapping("/{contestId}/leaderboard")
	public List<ContestLeaderboardEntryDto> getLeaderboard(@PathVariable Long contestId) {
		return contestSubmissionService.getLeaderboard(contestId);
	}
}

package com.project.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.project.dto.ContestLeaderboardEntryDto;
import com.project.dto.ProblemSummaryDto;
import com.project.dto.SubmissionDto;
import com.project.dto.SubmissionRequest;
import com.project.dto.SubmissionResultDto;
import com.project.model.Contest;
import com.project.model.ContestSubmission;
import com.project.model.Problem;
import com.project.model.TestCase;
import com.project.model.User;
import com.project.repository.ContestRepository;
import com.project.repository.ContestSubmissionRepository;
import com.project.repository.UserRepository;

@Service
public class ContestSubmissionService {

	private static final int WRONG_ATTEMPT_PENALTY_MINUTES = 20;

	private final ContestRepository contestRepository;
	private final ContestSubmissionRepository contestSubmissionRepository;
	private final UserRepository userRepository;
	private final Judge0Service judge0Service;

	public ContestSubmissionService(
			ContestRepository contestRepository,
			ContestSubmissionRepository contestSubmissionRepository,
			UserRepository userRepository,
			Judge0Service judge0Service) {
		this.contestRepository = contestRepository;
		this.contestSubmissionRepository = contestSubmissionRepository;
		this.userRepository = userRepository;
		this.judge0Service = judge0Service;
	}

	public SubmissionResultDto submit(Long contestId, Long problemId, SubmissionRequest request) {
		Contest contest = findContestById(contestId);
		validateContestIsLive(contest);
		Problem problem = findContestProblem(contest, problemId);
		User user = getContestUser(request.getUserId());

		List<TestCase> testCases = problem.getTestCases();
		int passed = 0;

		for (TestCase testCase : testCases) {
			Map<String, String> result = judge0Service.run(
					request.getCode(),
					request.getLanguage(),
					testCase.getInput());

			SubmissionResultDto errorResponse = buildJudgeError(result);
			if (errorResponse != null) {
				saveContestSubmission(contest, problem, request, errorResponse.getStatus(), user);
				return errorResponse;
			}

			String output = normalize(result.get("stdout"));
			String expected = normalize(testCase.getExpectedOutput());

			if (!output.equals(expected)) {
				saveContestSubmission(contest, problem, request, "Wrong Answer", user);
				SubmissionResultDto wrongAnswer = new SubmissionResultDto();
				wrongAnswer.setStatus("Wrong Answer");
				wrongAnswer.setInput(testCase.getInput());
				wrongAnswer.setExpected(expected);
				wrongAnswer.setGot(output);
				return wrongAnswer;
			}

			passed++;
		}

		saveContestSubmission(contest, problem, request, "Accepted", user);
		SubmissionResultDto accepted = new SubmissionResultDto();
		accepted.setStatus("Accepted");
		accepted.setPassed(passed);
		accepted.setTotal(testCases.size());
		return accepted;
	}

	public List<SubmissionDto> getContestProblemHistory(Long contestId, Long problemId, Long userId) {
		return contestSubmissionRepository
				.findByContestIdAndProblemIdAndUserIdOrderByCreatedAtDesc(contestId, problemId, userId)
				.stream()
				.map(this::toHistoryItem)
				.toList();
	}

	public List<ContestLeaderboardEntryDto> getLeaderboard(Long contestId) {
		Contest contest = findContestById(contestId);
		List<ContestSubmission> submissions = contestSubmissionRepository.findByContestIdOrderByCreatedAtAsc(contestId);

		Map<Long, List<ContestSubmission>> submissionsByUser = submissions.stream()
				.filter(submission -> submission.getUser() != null && submission.getUser().getId() != null)
				.collect(Collectors.groupingBy(submission -> submission.getUser().getId()));

		List<ContestLeaderboardEntryDto> leaderboard = new ArrayList<>();

		for (List<ContestSubmission> userSubmissions : submissionsByUser.values()) {
			if (userSubmissions.isEmpty()) {
				continue;
			}

			ContestLeaderboardEntryDto entry = buildLeaderboardEntry(contest, userSubmissions);
			leaderboard.add(entry);
		}

		leaderboard.sort(
				Comparator.comparingInt(ContestLeaderboardEntryDto::getSolved).reversed()
						.thenComparingLong(ContestLeaderboardEntryDto::getPenalty)
						.thenComparing(ContestLeaderboardEntryDto::getUsername, String.CASE_INSENSITIVE_ORDER));

		for (int index = 0; index < leaderboard.size(); index++) {
			leaderboard.get(index).setRank(index + 1);
		}

		return leaderboard;
	}

	private ContestLeaderboardEntryDto buildLeaderboardEntry(
			Contest contest,
			List<ContestSubmission> userSubmissions) {
		Map<Long, List<ContestSubmission>> submissionsByProblem = userSubmissions.stream()
				.filter(submission -> submission.getProblem() != null && submission.getProblem().getId() != null)
				.collect(Collectors.groupingBy(submission -> submission.getProblem().getId()));

		int solved = 0;
		long penalty = 0;
		User user = userSubmissions.get(0).getUser();

		for (List<ContestSubmission> problemSubmissions : submissionsByProblem.values()) {
			problemSubmissions.sort(Comparator.comparing(ContestSubmission::getCreatedAt));

			ContestSubmission acceptedSubmission = problemSubmissions.stream()
					.filter(submission -> "Accepted".equals(submission.getStatus()))
					.findFirst()
					.orElse(null);

			if (acceptedSubmission == null) {
				continue;
			}

			long wrongAttempts = problemSubmissions.stream()
					.takeWhile(submission -> !Objects.equals(submission.getId(), acceptedSubmission.getId()))
					.filter(submission -> !"Accepted".equals(submission.getStatus()))
					.count();

			penalty += wrongAttempts * WRONG_ATTEMPT_PENALTY_MINUTES;
			solved++;
		}

		ContestLeaderboardEntryDto entry = new ContestLeaderboardEntryDto();
		entry.setUserId(user.getId());
		entry.setUsername(user.getUsername());
		entry.setSolved(solved);
		entry.setPenalty(penalty);
		return entry;
	}

	private Contest findContestById(Long contestId) {
		return contestRepository.findById(contestId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Contest not found"));
	}

	private Problem findContestProblem(Contest contest, Long problemId) {
		return contest.getProblems().stream()
				.filter(problem -> Objects.equals(problem.getId(), problemId))
				.findFirst()
				.orElseThrow(() -> new ResponseStatusException(
						HttpStatus.BAD_REQUEST,
						"Selected problem does not belong to this contest"));
	}

	private void validateContestIsLive(Contest contest) {
		LocalDateTime now = LocalDateTime.now();
		LocalDateTime endTime = contest.getStartTime().plusMinutes(contest.getDurationMinutes());

		if (now.isBefore(contest.getStartTime())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Contest has not started yet");
		}

		if (now.isAfter(endTime)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Contest has already ended");
		}
	}

	private User getContestUser(Long userId) {
		if (userId == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "UserId required");
		}

		if (userId == 0L) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Admin cannot join contests");
		}

		return userRepository.findById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
	}

	private SubmissionResultDto buildJudgeError(Map<String, String> result) {
		if (result.get("compile_output") != null) {
			SubmissionResultDto response = new SubmissionResultDto();
			response.setStatus("Compilation Error");
			response.setError(result.get("compile_output"));
			return response;
		}

		if (result.get("stderr") != null) {
			SubmissionResultDto response = new SubmissionResultDto();
			response.setStatus("Runtime Error");
			response.setError(result.get("stderr"));
			return response;
		}

		if (result.get("message") != null) {
			SubmissionResultDto response = new SubmissionResultDto();
			response.setStatus("Error");
			response.setError(result.get("message"));
			return response;
		}

		return null;
	}

	private void saveContestSubmission(
			Contest contest,
			Problem problem,
			SubmissionRequest request,
			String status,
			User user) {
		ContestSubmission submission = new ContestSubmission();
		submission.setContest(contest);
		submission.setProblem(problem);
		submission.setCode(request.getCode());
		submission.setLanguage(request.getLanguage());
		submission.setStatus(status);
		submission.setUser(user);

		contestSubmissionRepository.save(submission);
	}

	private SubmissionDto toHistoryItem(ContestSubmission submission) {
		SubmissionDto response = new SubmissionDto();
		response.setId(submission.getId());
		response.setCode(submission.getCode());
		response.setLanguage(submission.getLanguage());
		response.setStatus(submission.getStatus());
		response.setCreatedAt(submission.getCreatedAt());
		response.setProblem(toProblemSummary(submission.getProblem()));
		return response;
	}

	private ProblemSummaryDto toProblemSummary(Problem problem) {
		if (problem == null) {
			return null;
		}

		ProblemSummaryDto dto = new ProblemSummaryDto();
		dto.setId(problem.getId());
		dto.setTitle(problem.getTitle());
		return dto;
	}

	private String normalize(String value) {
		return value == null ? "" : value.trim().replace("\r\n", "\n");
	}
}

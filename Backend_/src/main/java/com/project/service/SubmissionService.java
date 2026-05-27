package com.project.service;

import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.project.dto.SolutionAnalysisRequest;
import com.project.dto.SolutionAnalysisResponse;
import com.project.dto.ProblemSummaryDto;
import com.project.dto.SubmissionDto;
import com.project.dto.SubmissionRequest;
import com.project.dto.SubmissionResultDto;
import com.project.dto.UserStatsDto;
import com.project.model.Problem;
import com.project.model.Submission;
import com.project.model.TestCase;
import com.project.model.User;
import com.project.repository.ProblemRepository;
import com.project.repository.SubmissionRepository;
import com.project.repository.UserRepository;

@Service
public class SubmissionService {

	private final SubmissionRepository submissionRepository;
	private final UserRepository userRepository;
	private final ProblemRepository problemRepository;
	private final Judge0Service judge0Service;
	private final SolutionAnalysisService solutionAnalysisService;

	public SubmissionService(
			SubmissionRepository submissionRepository,
			UserRepository userRepository,
			ProblemRepository problemRepository,
			Judge0Service judge0Service,
			SolutionAnalysisService solutionAnalysisService) {
		this.submissionRepository = submissionRepository;
		this.userRepository = userRepository;
		this.problemRepository = problemRepository;
		this.judge0Service = judge0Service;
		this.solutionAnalysisService = solutionAnalysisService;
	}

	public SubmissionResultDto submit(Long problemId, SubmissionRequest request) {
		Problem problem = findProblemById(problemId);
		User user = getUser(request.getUserId());
		List<TestCase> testCases = problem.getTestCases();
		int passed = 0;

		for (TestCase testCase : testCases) {
			Map<String, String> result = judge0Service.run(
					request.getCode(),
					request.getLanguage(),
					testCase.getInput());

			SubmissionResultDto errorResponse = buildJudgeError(result);

			if (errorResponse != null) {
				saveSubmission(problem, request, errorResponse.getStatus(), user);
				return errorResponse;
			}

			String output = normalize(result.get("stdout"));
			String expected = normalize(testCase.getExpectedOutput());

			if (!output.equals(expected)) {
				saveSubmission(problem, request, "Wrong Answer", user);
				SubmissionResultDto wrongAnswer = new SubmissionResultDto();
				wrongAnswer.setStatus("Wrong Answer");
				wrongAnswer.setInput(testCase.getInput());
				wrongAnswer.setExpected(expected);
				wrongAnswer.setGot(output);
				return wrongAnswer;
			}

			passed++;
		}

		saveSubmission(problem, request, "Accepted", user);
		SubmissionResultDto accepted = new SubmissionResultDto();
		accepted.setStatus("Accepted");
		accepted.setPassed(passed);
		accepted.setTotal(testCases.size());
		return accepted;
	}

	public SolutionAnalysisResponse analyzeSolution(Long problemId, SolutionAnalysisRequest request) {
		Problem problem = findProblemById(problemId);
		return solutionAnalysisService.analyzeSolution(problem, request.getCode(), request.getLanguage());
	}

	public List<SubmissionDto> getUserProblemHistory(Long problemId, Long userId) {
		return submissionRepository.findByProblemIdAndUserId(problemId, userId).stream()
				.map(this::toHistoryItem)
				.toList();
	}

	public UserStatsDto getUserStats(Long userId) {
		List<Submission> submissions = submissionRepository.findByUserId(userId);
		int total = submissions.size();
		int solved = countAccepted(submissions);
		int easy = countAcceptedByDifficulty(submissions, "Easy");
		int medium = countAcceptedByDifficulty(submissions, "Medium");
		int hard = countAcceptedByDifficulty(submissions, "Hard");

		User user = userRepository.findById(userId).orElse(null);
		String username = user != null ? user.getUsername() : "User";

		UserStatsDto response = new UserStatsDto();
		response.setUsername(username);
		response.setTotalSubmissions(total);
		response.setSolved(solved);
		response.setEasy(easy);
		response.setMedium(medium);
		response.setHard(hard);
		response.setRecent(submissions.stream().limit(10).map(this::toHistoryItem).toList());
		return response;
	}

	private Problem findProblemById(Long id) {
		return problemRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Problem not found"));
	}

	private User getUser(Long userId) {
		if (userId == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "UserId required");
		}

		if (userId == 0L) {
			User adminUser = new User();
			adminUser.setId(0L);
			adminUser.setUsername("Admin");
			return adminUser;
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

	private int countAccepted(List<Submission> submissions) {
		return (int) submissions.stream()
				.filter(submission -> submission.getStatus().equals("Accepted"))
				.map(Submission::getProblem)
				.filter(Objects::nonNull)
				.map(Problem::getId)
				.filter(Objects::nonNull)
				.distinct()
				.count();
	}

	private int countAcceptedByDifficulty(List<Submission> submissions, String difficulty) {
		return (int) submissions.stream()
				.filter(submission -> submission.getStatus().equals("Accepted"))
				.map(Submission::getProblem)
				.filter(Objects::nonNull)
				.filter(problem -> difficulty.equals(problem.getDifficulty()))
				.map(Problem::getId)
				.filter(Objects::nonNull)
				.distinct()
				.count();
	}

	private void saveSubmission(Problem problem, SubmissionRequest request, String status, User user) {
		if (user.getId() == 0) {
			return;
		}

		Submission submission = new Submission();
		submission.setProblem(problem);
		submission.setCode(request.getCode());
		submission.setLanguage(request.getLanguage());
		submission.setStatus(status);
		submission.setUser(user);

		submissionRepository.save(submission);
	}

	private SubmissionDto toHistoryItem(Submission submission) {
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

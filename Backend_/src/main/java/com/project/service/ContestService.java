package com.project.service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.project.dto.ContestDto;
import com.project.dto.ContestSummaryDto;
import com.project.dto.ProblemSummaryDto;
import com.project.model.Contest;
import com.project.model.Problem;
import com.project.repository.ContestRepository;
import com.project.repository.ProblemRepository;

@Service
public class ContestService {

	private final ContestRepository contestRepository;
	private final ProblemRepository problemRepository;

	public ContestService(ContestRepository contestRepository, ProblemRepository problemRepository) {
		this.contestRepository = contestRepository;
		this.problemRepository = problemRepository;
	}

	public ContestDto createContest(ContestDto request) {
		validateRequest(request);

		Contest contest = new Contest();
		contest.setTitle(request.getTitle());
		contest.setDescription(request.getDescription());
		contest.setStartTime(request.getStartTime());
		contest.setDurationMinutes(request.getDurationMinutes());
		contest.setProblems(resolveProblems(request.getProblemIds()));

		return toContestDto(contestRepository.save(contest));
	}

	public List<ContestSummaryDto> getContests() {
		return contestRepository.findAll().stream()
				.sorted(Comparator.comparing(Contest::getStartTime))
				.map(this::toSummaryDto)
				.toList();
	}

	public List<ContestSummaryDto> getUpcomingContests() {
		return contestRepository.findAll().stream()
				.filter(contest -> "Upcoming".equals(resolveStatus(contest)))
				.sorted(Comparator.comparing(Contest::getStartTime))
				.map(this::toSummaryDto)
				.toList();
	}

	public List<ContestSummaryDto> getLiveContests() {
		return contestRepository.findAll().stream()
				.filter(contest -> "Live".equals(resolveStatus(contest)))
				.sorted(Comparator.comparing(Contest::getStartTime))
				.map(this::toSummaryDto)
				.toList();
	}

	public ContestDto getContestById(Long id) {
		return toContestDto(findContestById(id));
	}

	private Contest findContestById(Long id) {
		return contestRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Contest not found"));
	}

	private void validateRequest(ContestDto request) {
		if (request.getTitle() == null || request.getTitle().isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Contest title is required");
		}

		if (request.getStartTime() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Contest start time is required");
		}

		if (request.getDurationMinutes() == null || request.getDurationMinutes() <= 0) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Contest duration must be greater than 0");
		}
	}

	private List<Problem> resolveProblems(List<Long> problemIds) {
		if (problemIds == null || problemIds.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one problem must be selected");
		}

		List<Problem> problems = problemRepository.findAllById(problemIds);
		if (problems.size() != problemIds.size()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "One or more selected problems do not exist");
		}

		return problems;
	}

	private ContestDto toContestDto(Contest contest) {
		ContestDto dto = new ContestDto();
		dto.setId(contest.getId());
		dto.setTitle(contest.getTitle());
		dto.setDescription(contest.getDescription());
		dto.setStartTime(contest.getStartTime());
		dto.setDurationMinutes(contest.getDurationMinutes());
		dto.setEndTime(resolveEndTime(contest));
		dto.setStatus(resolveStatus(contest));
		dto.setProblemIds(contest.getProblems().stream().map(Problem::getId).toList());
		dto.setProblems(contest.getProblems().stream().map(this::toProblemSummary).toList());
		return dto;
	}

	private ContestSummaryDto toSummaryDto(Contest contest) {
		ContestSummaryDto dto = new ContestSummaryDto();
		dto.setId(contest.getId());
		dto.setTitle(contest.getTitle());
		dto.setDescription(contest.getDescription());
		dto.setStartTime(contest.getStartTime());
		dto.setDurationMinutes(contest.getDurationMinutes());
		dto.setEndTime(resolveEndTime(contest));
		dto.setStatus(resolveStatus(contest));
		dto.setProblemCount(contest.getProblems() == null ? 0 : contest.getProblems().size());
		return dto;
	}

	private ProblemSummaryDto toProblemSummary(Problem problem) {
		ProblemSummaryDto dto = new ProblemSummaryDto();
		dto.setId(problem.getId());
		dto.setTitle(problem.getTitle());
		return dto;
	}

	private LocalDateTime resolveEndTime(Contest contest) {
		return contest.getStartTime().plusMinutes(contest.getDurationMinutes());
	}

	private String resolveStatus(Contest contest) {
		LocalDateTime now = LocalDateTime.now();
		LocalDateTime startTime = contest.getStartTime();
		LocalDateTime endTime = resolveEndTime(contest);

		if (now.isBefore(startTime)) {
			return "Upcoming";
		}

		if (now.isAfter(endTime)) {
			return "Ended";
		}

		return "Live";
	}
}

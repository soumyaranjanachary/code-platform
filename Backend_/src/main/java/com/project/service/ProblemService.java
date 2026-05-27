package com.project.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.project.dto.ProblemDto;
import com.project.dto.TagDto;
import com.project.dto.TestCaseDto;
import com.project.model.Problem;
import com.project.model.Tag;
import com.project.model.TestCase;
import com.project.repository.ProblemRepository;
import com.project.repository.SubmissionRepository;
import com.project.repository.TagRepository;

@Service
public class ProblemService {

	private final ProblemRepository problemRepository;
	private final SubmissionRepository submissionRepository;
	private final TagRepository tagRepository;

	public ProblemService(
			ProblemRepository problemRepository,
			SubmissionRepository submissionRepository,
			TagRepository tagRepository) {
		this.problemRepository = problemRepository;
		this.submissionRepository = submissionRepository;
		this.tagRepository = tagRepository;
	}

	public ProblemDto createProblem(ProblemDto request) {
		Problem problem = new Problem();
		applyProblemRequest(problem, request);
		return toResponse(problemRepository.save(problem));
	}

	public List<ProblemDto> getAllProblems() {
		return problemRepository.findAll().stream()
				.map(this::toResponse)
				.toList();
	}

	public ProblemDto getProblem(Long id) {
		return toResponse(findProblemById(id));
	}

	@Transactional
	public ProblemDto updateProblem(Long id, ProblemDto request) {
		Problem existingProblem = findProblemById(id);
		applyProblemRequest(existingProblem, request);
		return toResponse(problemRepository.save(existingProblem));
	}

	@Transactional
	public void deleteProblem(Long id) {
		findProblemById(id);
		submissionRepository.deleteByProblemId(id);
		problemRepository.deleteById(id);
	}

	private Problem findProblemById(Long id) {
		return problemRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Problem not found"));
	}

	private void applyProblemRequest(Problem problem, ProblemDto request) {
		problem.setTitle(request.getTitle());
		problem.setDescription(request.getDescription());
		problem.setDifficulty(request.getDifficulty());
		problem.setConstraints(request.getConstraints());
		problem.setHints(request.getHints());
		problem.setStarterCodeJava(request.getStarterCodeJava());
		problem.setStarterCodePython(request.getStarterCodePython());
		problem.setTags(resolveTags(request.getTags()));
		replaceTestCases(problem, request.getTestCases());
	}

	private void replaceTestCases(Problem target, List<TestCaseDto> sourceTestCases) {
		List<TestCase> targetTestCases = target.getTestCases();
		if (targetTestCases == null) {
			targetTestCases = new ArrayList<>();
			target.setTestCases(targetTestCases);
		} else {
			targetTestCases.clear();
		}

		targetTestCases.addAll(copyTestCases(sourceTestCases, target));
	}

	private List<TestCase> copyTestCases(List<TestCaseDto> sourceTestCases, Problem problem) {
		List<TestCase> copiedTestCases = new ArrayList<>();

		if (sourceTestCases == null) {
			return copiedTestCases;
		}

		for (TestCaseDto testCaseDto : sourceTestCases) {
			TestCase copiedTestCase = new TestCase();
			copiedTestCase.setInput(testCaseDto.getInput());
			copiedTestCase.setExpectedOutput(testCaseDto.getExpectedOutput());
			copiedTestCase.setSample(testCaseDto.isSample());
			copiedTestCase.setProblem(problem);
			copiedTestCases.add(copiedTestCase);
		}

		return copiedTestCases;
	}

	private List<Tag> resolveTags(List<TagDto> incomingTags) {
		if (incomingTags == null) {
			return null;
		}

		List<Tag> resolvedTags = new ArrayList<>();

		for (TagDto incomingTag : incomingTags) {
			Tag savedTag = tagRepository.findByName(incomingTag.getName())
					.orElseGet(() -> {
						Tag tag = new Tag();
						tag.setName(incomingTag.getName());
						return tagRepository.save(tag);
					});
			resolvedTags.add(savedTag);
		}

		return resolvedTags;
	}

	private ProblemDto toResponse(Problem problem) {
		ProblemDto response = new ProblemDto();
		response.setId(problem.getId());
		response.setTitle(problem.getTitle());
		response.setDescription(problem.getDescription());
		response.setDifficulty(problem.getDifficulty());
		response.setConstraints(problem.getConstraints());
		response.setHints(problem.getHints());
		response.setStarterCodeJava(problem.getStarterCodeJava());
		response.setStarterCodePython(problem.getStarterCodePython());
		response.setTags(problem.getTags() == null
				? List.of()
				: problem.getTags().stream().map(this::toTagDto).toList());
		response.setTestCases(problem.getTestCases() == null
				? List.of()
				: problem.getTestCases().stream().map(this::toTestCaseDto).toList());
		return response;
	}

	private TagDto toTagDto(Tag tag) {
		TagDto dto = new TagDto();
		dto.setId(tag.getId());
		dto.setName(tag.getName());
		return dto;
	}

	private TestCaseDto toTestCaseDto(TestCase testCase) {
		TestCaseDto dto = new TestCaseDto();
		dto.setId(testCase.getId());
		dto.setInput(testCase.getInput());
		dto.setExpectedOutput(testCase.getExpectedOutput());
		dto.setSample(testCase.isSample());
		return dto;
	}
}

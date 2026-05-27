package com.project.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.project.dto.ProblemDto;
import com.project.service.ProblemService;

@RestController
@RequestMapping("/api/problems")
@CrossOrigin(origins = "http://localhost:5173")
public class ProblemController {

	private final ProblemService problemService;

	public ProblemController(ProblemService problemService) {
		this.problemService = problemService;
	}

	@PostMapping
	public ProblemDto createProblem(@RequestBody ProblemDto request) {
		return problemService.createProblem(request);
	}

	@GetMapping
	public List<ProblemDto> getAllProblems() {
		return problemService.getAllProblems();
	}

	@GetMapping("/{id}")
	public ProblemDto getProblem(@PathVariable Long id) {
		return problemService.getProblem(id);
	}

	@PutMapping("/{id}")
	public ProblemDto updateProblem(@PathVariable Long id, @RequestBody ProblemDto request) {
		return problemService.updateProblem(id, request);
	}

	@DeleteMapping("/{id}")
	public void deleteProblem(@PathVariable Long id) {
		problemService.deleteProblem(id);
	}
}

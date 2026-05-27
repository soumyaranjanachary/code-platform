package com.project.dto;

import java.util.List;

public class ProblemDto {

	private Long id;
	private String title;
	private String difficulty;
	private String description;
	private String constraints;
	private String starterCodeJava;
	private String starterCodePython;
	private List<String> hints;
	private List<TagDto> tags;
	private List<TestCaseDto> testCases;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getDifficulty() {
		return difficulty;
	}

	public void setDifficulty(String difficulty) {
		this.difficulty = difficulty;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public String getConstraints() {
		return constraints;
	}

	public void setConstraints(String constraints) {
		this.constraints = constraints;
	}

	public String getStarterCodeJava() {
		return starterCodeJava;
	}

	public void setStarterCodeJava(String starterCodeJava) {
		this.starterCodeJava = starterCodeJava;
	}

	public String getStarterCodePython() {
		return starterCodePython;
	}

	public void setStarterCodePython(String starterCodePython) {
		this.starterCodePython = starterCodePython;
	}

	public List<String> getHints() {
		return hints;
	}

	public void setHints(List<String> hints) {
		this.hints = hints;
	}

	public List<TagDto> getTags() {
		return tags;
	}

	public void setTags(List<TagDto> tags) {
		this.tags = tags;
	}

	public List<TestCaseDto> getTestCases() {
		return testCases;
	}

	public void setTestCases(List<TestCaseDto> testCases) {
		this.testCases = testCases;
	}
}

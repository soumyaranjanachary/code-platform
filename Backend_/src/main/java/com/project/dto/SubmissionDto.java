package com.project.dto;

import java.time.LocalDateTime;

public class SubmissionDto {

	private Long id;
	private String code;
	private String language;
	private String status;
	private LocalDateTime createdAt;
	private ProblemSummaryDto problem;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getCode() {
		return code;
	}

	public void setCode(String code) {
		this.code = code;
	}

	public String getLanguage() {
		return language;
	}

	public void setLanguage(String language) {
		this.language = language;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public ProblemSummaryDto getProblem() {
		return problem;
	}

	public void setProblem(ProblemSummaryDto problem) {
		this.problem = problem;
	}
}

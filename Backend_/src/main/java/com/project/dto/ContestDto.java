package com.project.dto;

import java.time.LocalDateTime;
import java.util.List;

public class ContestDto {

	private Long id;
	private String title;
	private String description;
	private LocalDateTime startTime;
	private Integer durationMinutes;
	private LocalDateTime endTime;
	private String status;
	private List<Long> problemIds;
	private List<ProblemSummaryDto> problems;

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

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public LocalDateTime getStartTime() {
		return startTime;
	}

	public void setStartTime(LocalDateTime startTime) {
		this.startTime = startTime;
	}

	public Integer getDurationMinutes() {
		return durationMinutes;
	}

	public void setDurationMinutes(Integer durationMinutes) {
		this.durationMinutes = durationMinutes;
	}

	public LocalDateTime getEndTime() {
		return endTime;
	}

	public void setEndTime(LocalDateTime endTime) {
		this.endTime = endTime;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public List<Long> getProblemIds() {
		return problemIds;
	}

	public void setProblemIds(List<Long> problemIds) {
		this.problemIds = problemIds;
	}

	public List<ProblemSummaryDto> getProblems() {
		return problems;
	}

	public void setProblems(List<ProblemSummaryDto> problems) {
		this.problems = problems;
	}
}

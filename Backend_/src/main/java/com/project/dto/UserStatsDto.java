package com.project.dto;

import java.util.List;

public class UserStatsDto {

	private String username;
	private int totalSubmissions;
	private int solved;
	private int easy;
	private int medium;
	private int hard;
	private List<SubmissionDto> recent;

	public String getUsername() {
		return username;
	}

	public void setUsername(String username) {
		this.username = username;
	}

	public int getTotalSubmissions() {
		return totalSubmissions;
	}

	public void setTotalSubmissions(int totalSubmissions) {
		this.totalSubmissions = totalSubmissions;
	}

	public int getSolved() {
		return solved;
	}

	public void setSolved(int solved) {
		this.solved = solved;
	}

	public int getEasy() {
		return easy;
	}

	public void setEasy(int easy) {
		this.easy = easy;
	}

	public int getMedium() {
		return medium;
	}

	public void setMedium(int medium) {
		this.medium = medium;
	}

	public int getHard() {
		return hard;
	}

	public void setHard(int hard) {
		this.hard = hard;
	}

	public List<SubmissionDto> getRecent() {
		return recent;
	}

	public void setRecent(List<SubmissionDto> recent) {
		this.recent = recent;
	}
}

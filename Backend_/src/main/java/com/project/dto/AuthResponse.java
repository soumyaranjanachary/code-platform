package com.project.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class AuthResponse {

	private Long userId;
	private String token;
	@JsonProperty("isAdmin")
	private boolean admin;
	private String message;

	public AuthResponse() {
	}

	public AuthResponse(Long userId, String token, boolean admin, String message) {
		this.userId = userId;
		this.token = token;
		this.admin = admin;
		this.message = message;
	}

	public Long getUserId() {
		return userId;
	}

	public void setUserId(Long userId) {
		this.userId = userId;
	}

	public String getToken() {
		return token;
	}

	public void setToken(String token) {
		this.token = token;
	}

	@JsonProperty("isAdmin")
	public boolean isAdmin() {
		return admin;
	}

	@JsonProperty("isAdmin")
	public void setAdmin(boolean admin) {
		this.admin = admin;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}
}

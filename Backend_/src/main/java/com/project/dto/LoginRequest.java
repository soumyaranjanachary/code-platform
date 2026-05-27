package com.project.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

public class LoginRequest {

	@JsonAlias("username")
	private String email;
	private String password;

	public String getEmail() {
		return email;
	}

	public String getPassword() {
		return password;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public void setPassword(String password) {
		this.password = password;
	}
}

package com.project.dto;

public class CodeRunResponse {

	private String type;
	private String output;

	public CodeRunResponse() {
	}

	public CodeRunResponse(String type, String output) {
		this.type = type;
		this.output = output;
	}

	public String getType() {
		return type;
	}

	public void setType(String type) {
		this.type = type;
	}

	public String getOutput() {
		return output;
	}

	public void setOutput(String output) {
		this.output = output;
	}
}

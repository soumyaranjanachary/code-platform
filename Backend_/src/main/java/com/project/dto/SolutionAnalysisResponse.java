package com.project.dto;

public class SolutionAnalysisResponse {

	private String timeComplexity;
	private String spaceComplexity;
	private String algorithm;
	private String improvements;

	public String getTimeComplexity() {
		return timeComplexity;
	}

	public void setTimeComplexity(String timeComplexity) {
		this.timeComplexity = timeComplexity;
	}

	public String getSpaceComplexity() {
		return spaceComplexity;
	}

	public void setSpaceComplexity(String spaceComplexity) {
		this.spaceComplexity = spaceComplexity;
	}

	public String getAlgorithm() {
		return algorithm;
	}

	public void setAlgorithm(String algorithm) {
		this.algorithm = algorithm;
	}

	public String getImprovements() {
		return improvements;
	}

	public void setImprovements(String improvements) {
		this.improvements = improvements;
	}
}

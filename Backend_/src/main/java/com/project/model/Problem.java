package com.project.model;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;

@Entity
public class Problem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String title;
	private String difficulty;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(columnDefinition = "TEXT")
	private String constraints;

	@Column(columnDefinition = "TEXT")
	private String starterCodeJava;

	@Column(columnDefinition = "TEXT")
	private String starterCodePython;


	@ElementCollection
	@CollectionTable(name = "problem_hints", joinColumns = @JoinColumn(name = "problem_id"))
	@Column(name = "hint")
	private List<String> hints;


	@OneToMany(mappedBy = "problem", cascade = jakarta.persistence.CascadeType.ALL, orphanRemoval = true)
	@JsonManagedReference
	private List<TestCase> testCases;


	@ManyToMany(fetch = FetchType.EAGER)
	@JoinTable(
			name = "problem_tags",
			joinColumns = @JoinColumn(name = "problem_id"),
			inverseJoinColumns = @JoinColumn(name = "tag_id"))
	private List<Tag> tags;




	

	//getter & setter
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

	public List<TestCase> getTestCases() {
		return testCases;
	}

	// The controller sets the parent problem on each test case before saving.
	public void setTestCases(List<TestCase> testCases) {
		this.testCases = testCases;
	}

	public List<Tag> getTags() {
		return tags;
	}

	public void setTags(List<Tag> tags) {
		this.tags = tags;
	}
}

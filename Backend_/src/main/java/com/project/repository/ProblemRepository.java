package com.project.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.model.Problem;

public interface ProblemRepository extends JpaRepository<Problem, Long> {
	boolean existsByTitle(String title);
}

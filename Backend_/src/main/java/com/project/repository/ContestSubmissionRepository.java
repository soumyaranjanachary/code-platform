package com.project.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.model.ContestSubmission;

public interface ContestSubmissionRepository extends JpaRepository<ContestSubmission, Long> {

	List<ContestSubmission> findByContestIdOrderByCreatedAtAsc(Long contestId);

	List<ContestSubmission> findByContestIdAndProblemIdAndUserIdOrderByCreatedAtDesc(
			Long contestId,
			Long problemId,
			Long userId);
}

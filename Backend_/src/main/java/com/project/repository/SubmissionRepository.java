package com.project.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.project.model.Submission;
import java.util.List;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    List<Submission> findByUserId(Long userId);

    List<Submission> findByProblemIdAndUserId(Long problemId, Long userId);

    void deleteByProblemId(Long problemId);
}

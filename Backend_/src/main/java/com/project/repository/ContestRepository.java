package com.project.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.model.Contest;

public interface ContestRepository extends JpaRepository<Contest, Long> {
}

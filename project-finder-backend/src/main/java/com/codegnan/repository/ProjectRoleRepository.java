package com.codegnan.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codegnan.entity.ProjectRole;

public interface ProjectRoleRepository extends JpaRepository<ProjectRole, Long> {
    // Fetches all roles attached to a specific project
    List<ProjectRole> findByProjectId(Long projectId);
}

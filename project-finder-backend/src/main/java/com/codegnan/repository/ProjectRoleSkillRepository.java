package com.codegnan.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codegnan.entity.ProjectRoleSkill;

public interface ProjectRoleSkillRepository extends JpaRepository<ProjectRoleSkill, Long> {
    List<ProjectRoleSkill> findByProjectRoleId(Long projectRoleId);
}
package com.codegnan.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.codegnan.entity.Project;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    // Used to populate the Browse & Discover feed with OPEN projects
    List<Project> findByStatus(Project.Status status);
    
    // Finds all projects created by a specific user (for their dashboard)
    List<Project> findByCreatorId(Long creatorId);

    // Keyword matching against project title and description for the search bar
    @Query("SELECT p FROM Project p WHERE p.status = 'OPEN' AND " +
           "(LOWER(p.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Project> searchOpenProjectsByKeyword(@Param("keyword") String keyword);
}
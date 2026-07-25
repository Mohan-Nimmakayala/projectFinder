package com.codegnan.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.codegnan.dto.request.ProjectCreateRequestDto;
import com.codegnan.dto.request.ProjectStatusUpdateDto;
import com.codegnan.dto.response.ProjectCardResponseDto;
import com.codegnan.dto.response.ProjectDetailResponseDto;
import com.codegnan.service.ProjectService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    // Workflow 2: Project Creation[cite: 3]
    @PostMapping
    public ResponseEntity<ProjectDetailResponseDto> createProject(
            @RequestHeader("UserId") Long userId, // Extracted from JWT in real app
            @RequestBody ProjectCreateRequestDto request) {
        ProjectDetailResponseDto createdProject = projectService.createProject(userId, request);
        return new ResponseEntity<>(createdProject, HttpStatus.CREATED);
    }

    // Workflow 3: Browse & Discover (The Feed)[cite: 3]
    @GetMapping
    public ResponseEntity<List<ProjectCardResponseDto>> getOpenProjects(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId) {
        // Supports filtering by category or searching by keyword[cite: 3]
        List<ProjectCardResponseDto> feed = projectService.getBrowseFeed(keyword, categoryId);
        return ResponseEntity.ok(feed);
    }

    // Workflow 3: Project Detail Page[cite: 3]
    @GetMapping("/{projectId}")
    public ResponseEntity<ProjectDetailResponseDto> getProjectDetails(@PathVariable Long projectId) {
        ProjectDetailResponseDto details = projectService.getProjectDetails(projectId);
        return ResponseEntity.ok(details);
    }

    @GetMapping("/my/created")
    public ResponseEntity<List<ProjectCardResponseDto>> getMyCreatedProjects(@RequestHeader("UserId") Long userId) {
        return ResponseEntity.ok(projectService.getMyCreatedProjects(userId));
    }

    @GetMapping("/my/joined")
    public ResponseEntity<List<ProjectCardResponseDto>> getMyJoinedProjects(@RequestHeader("UserId") Long userId) {
        return ResponseEntity.ok(projectService.getMyJoinedProjects(userId));
    }

    // Workflow 6: Post-Formation Project Lifecycle[cite: 3]
    @PatchMapping("/{projectId}/status")
    public ResponseEntity<Void> updateProjectStatus(
            @RequestHeader("UserId") Long creatorId,
            @PathVariable Long projectId,
            @RequestBody ProjectStatusUpdateDto statusUpdate) {
        // Creator manually marks IN_PROGRESS, COMPLETED, or ABANDONED[cite: 3]
        projectService.updateProjectStatus(creatorId, projectId, statusUpdate);
        return ResponseEntity.noContent().build();
    }

    // Project owner can delete their own project
    @DeleteMapping("/{projectId}")
    public ResponseEntity<Void> deleteProject(
            @RequestHeader("UserId") Long creatorId,
            @PathVariable Long projectId) {
        projectService.deleteProject(creatorId, projectId);
        return ResponseEntity.noContent().build();
    }
}

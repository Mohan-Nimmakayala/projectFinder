package com.codegnan.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.codegnan.dto.response.AdminProjectDto;
import com.codegnan.dto.response.AdminUserDto;
import com.codegnan.dto.response.StatsResponseDto;
import com.codegnan.entity.Category;
import com.codegnan.entity.Skill;
import com.codegnan.service.AdminService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // Skills
    @GetMapping("/skills")
    public ResponseEntity<List<Skill>> getAllSkills() {
        return ResponseEntity.ok(adminService.getAllSkills());
    }

    @PostMapping("/skills")
    public ResponseEntity<Skill> addSkill(@RequestBody Map<String, String> body) {
        Skill skill = adminService.addSkill(body.get("name"), body.getOrDefault("category", ""));
        return new ResponseEntity<>(skill, HttpStatus.CREATED);
    }

    @PatchMapping("/skills/{id}/toggle")
    public ResponseEntity<Skill> toggleSkill(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleSkillActive(id));
    }

    // Categories
    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(adminService.getAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<Category> addCategory(@RequestBody Map<String, String> body) {
        Category category = adminService.addCategory(body.get("name"));
        return new ResponseEntity<>(category, HttpStatus.CREATED);
    }

    @PatchMapping("/categories/{id}/toggle")
    public ResponseEntity<Category> toggleCategory(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleCategoryActive(id));
    }

    // Users
    @GetMapping("/users")
    public ResponseEntity<List<AdminUserDto>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PatchMapping("/users/{id}/suspend")
    public ResponseEntity<AdminUserDto> toggleSuspend(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleUserSuspend(id));
    }

    // Projects
    @GetMapping("/projects")
    public ResponseEntity<List<AdminProjectDto>> getAllProjects() {
        return ResponseEntity.ok(adminService.getAllProjects());
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Void> removeProject(@PathVariable Long id) {
        adminService.removeProject(id);
        return ResponseEntity.noContent().build();
    }

    // Stats
    @GetMapping("/stats")
    public ResponseEntity<StatsResponseDto> getStats() {
        return ResponseEntity.ok(adminService.getPlatformStats());
    }
}
package com.codegnan.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.codegnan.dto.request.ProfileSetupRequestDto;
import com.codegnan.dto.response.UserResponseDto;
import com.codegnan.entity.Category;
import com.codegnan.entity.Skill;
import com.codegnan.repository.CategoryRepository;
import com.codegnan.repository.SkillRepository;
import com.codegnan.service.ProfileService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final SkillRepository skillRepository;
    private final CategoryRepository categoryRepository;

    @GetMapping("/profile")
    public ResponseEntity<UserResponseDto> getProfile(@RequestHeader("UserId") Long userId) {
        return ResponseEntity.ok(profileService.getUserInfo(userId));
    }

    @GetMapping("/users/{userId}/profile")
    public ResponseEntity<UserResponseDto> getPublicProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(profileService.getUserInfo(userId));
    }

    @PostMapping("/profile")
    public ResponseEntity<UserResponseDto> setupProfile(
            @RequestHeader("UserId") Long userId,
            @RequestBody ProfileSetupRequestDto request) {
        return ResponseEntity.ok(profileService.setupProfile(userId, request));
    }

    @GetMapping("/skills")
    public ResponseEntity<List<Skill>> getActiveSkills() {
        return ResponseEntity.ok(skillRepository.findByIsActiveTrue());
    }

    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getActiveCategories() {
        return ResponseEntity.ok(categoryRepository.findByIsActiveTrue());
    }
}

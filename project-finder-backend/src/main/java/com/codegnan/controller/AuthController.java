package com.codegnan.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.codegnan.dto.request.LoginRequestDto;
import com.codegnan.dto.request.RegisterRequestDto;
import com.codegnan.dto.response.UserResponseDto;
import com.codegnan.service.AuthService;
import com.codegnan.service.ProfileService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final ProfileService profileService;

    // Workflow 1: Registration & Profile Setup[cite: 3]
    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterRequestDto request) {
        // Returns the JWT token as a string upon successful creation
        String jwtToken = authService.registerUser(request);
        return new ResponseEntity<>(jwtToken, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody LoginRequestDto request) {
        String jwtToken = authService.login(request);
        return ResponseEntity.ok(jwtToken);
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponseDto> getCurrentUser(@RequestHeader("UserId") Long userId) {
        return ResponseEntity.ok(profileService.getUserInfo(userId));
    }
}
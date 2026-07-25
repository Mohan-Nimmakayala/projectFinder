package com.codegnan.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.codegnan.dto.request.LoginRequestDto;
import com.codegnan.dto.request.RegisterRequestDto;
import com.codegnan.entity.User;
import com.codegnan.repository.UserRepository;
import com.codegnan.security.JwtUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public String registerUser(RegisterRequestDto request) {
        // Create the users row
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(User.Role.STUDENT);
        user.setStatus(User.Status.ACTIVE);

        userRepository.save(user);

        // Issue JWT token immediately — no email verification for MVP[cite: 3]
        return jwtUtil.generateToken(user.getEmail(), user.getId());
    }

    public String login(LoginRequestDto request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        return jwtUtil.generateToken(user.getEmail(), user.getId());
    }
}
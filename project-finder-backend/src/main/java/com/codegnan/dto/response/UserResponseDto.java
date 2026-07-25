package com.codegnan.dto.response;

import java.util.List;

import lombok.Data;

@Data
public class UserResponseDto {
    private Long id;
    private String name;
    private String email;
    private String role;
    private String status;
    private boolean profileComplete;

    // Profile fields (populated if profile exists)
    private String college;
    private String yearOfStudy;
    private String bio;
    private String githubUrl;
    private String linkedinUrl;
    private List<String> skills;
}

package com.codegnan.dto.response;

import java.util.List;

import lombok.Data;

@Data
public class ApplicationResponseDto {
    private Long applicationId;
    private String roleName; // Applications are grouped by role[cite: 3]
    private ApplicantProfileDto applicant; // View the applicant's full profile[cite: 3]
    private String coverNote; // The cover note they submitted[cite: 3]
    private String status; 

    @Data
    public static class ApplicantProfileDto {
        private Long userId;
        private String name;
        private String bio; //[cite: 3]
        private String college; //[cite: 3]
        private String githubUrl; //[cite: 3]
        private String linkedinUrl; //[cite: 3]
        private List<String> skills; //[cite: 3]
    }
}
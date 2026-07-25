package com.codegnan.dto.response;

import java.util.List;

import lombok.Data;

@Data
public class ProjectDetailResponseDto {
    private Long id;
    private String title;
    private String description; // Shows the complete project description[cite: 3]
    private String domain;
    private String creatorName;
    private String status;
    private List<RoleDetailDto> roles; 
    private List<TeamMemberDto> teamMembers; // List of team members already accepted[cite: 3]

    @Data
    public static class RoleDetailDto {
        private Long id;
        private String roleName;
        private String description;
        private List<String> requiredSkills; // Each role with its required skills[cite: 3]
        private Integer totalSlots;
        private Integer filledSlots; // How many slots are open vs filled[cite: 3]
    }

    @Data
    public static class TeamMemberDto {
        private String name; // Names visible once someone is accepted[cite: 3]
        private String roleName;
    }
}
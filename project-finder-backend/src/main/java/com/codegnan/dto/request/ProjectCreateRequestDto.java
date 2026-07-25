package com.codegnan.dto.request;

import java.util.List;

import lombok.Data;

@Data
public class ProjectCreateRequestDto {
    private String title; //[cite: 3]
    private String description; //[cite: 3]
    private Long categoryId; // Maps to domains like Web Dev, Mobile App, etc.[cite: 3]
    private List<RoleDto> roles; // The specific roles the creator needs[cite: 3]

    @Data
    public static class RoleDto {
        private String name; // e.g., "Backend Developer"[cite: 3]
        private String description; // Short description of what the role involves[cite: 3]
        private Integer slotCount; // Usually 1, but could be more[cite: 3]
        private List<Long> requiredSkillIds; // Selected from master skill tags[cite: 3]
    }
}

package com.codegnan.dto.response;

import java.util.List;

import lombok.Data;

@Data
public class ProjectCardResponseDto {
    private Long id;
    private String title; //[cite: 3]
    private String domain; //[cite: 3]
    private String creatorName; //[cite: 3]
    private List<RoleSummaryDto> requiredRoles; //[cite: 3]

    @Data
    public static class RoleSummaryDto {
        private String roleName;
        private Integer openSlots; // Displays how many slots are still open[cite: 3]
    }
}

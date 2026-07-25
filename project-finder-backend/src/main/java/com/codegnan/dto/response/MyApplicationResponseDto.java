package com.codegnan.dto.response;

import lombok.Data;

@Data
public class MyApplicationResponseDto {
    private Long id;
    private Long projectId;
    private Long roleId;
    private String roleName;
    private String status;
    private String coverNote;
    
    // Some frontend pages might need project title/status too
    private ProjectSummary project;
    
    @Data
    public static class ProjectSummary {
        private Long id;
        private String title;
        private String status;
    }
}

package com.codegnan.dto.request;

import lombok.Data;

@Data
public class ProjectStatusUpdateDto {
    private String status; // Moves status to IN_PROGRESS, COMPLETED, or ABANDONED[cite: 3]
    private String outcomeUrl; // Optional project outcome URL or GitHub link for completed projects[cite: 3]
}
package com.codegnan.dto.response;

import lombok.Data;

@Data
public class StatsResponseDto {
    private long totalProjects;
    private long activeTeams;
    private long totalStudents;
    private long applicationsThisWeek;
}

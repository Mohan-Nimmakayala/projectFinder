package com.codegnan.dto.response;

import lombok.Data;

@Data
public class AdminProjectDto {
    private Long id;
    private String title;
    private String categoryName;
    private String creatorName;
    private Long creatorId;
    private String status;
}

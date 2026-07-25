package com.codegnan.dto.response;

import lombok.Data;

@Data
public class NotificationResponseDto {
    private Long id;
    private String type;
    private String message;
    private boolean read;
    private String createdAt;
}

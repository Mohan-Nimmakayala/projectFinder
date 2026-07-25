package com.codegnan.dto.response;

import lombok.Data;

@Data
public class AdminUserDto {
    private Long id;
    private String name;
    private String email;
    private String role;
    private String status;
}

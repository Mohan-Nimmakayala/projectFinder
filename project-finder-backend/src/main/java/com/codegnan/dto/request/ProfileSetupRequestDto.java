package com.codegnan.dto.request;

import java.util.List;

import lombok.Data;

@Data
public class ProfileSetupRequestDto {
    private String collegeName; //
    private String yearOfStudy; //
    private String bio; //
    private String githubUrl; //
    private String linkedinUrl; //[cite: 3]
    private List<Long> skillIds; // Selected from the admin-managed master skill list[cite: 3]
}

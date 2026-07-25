package com.codegnan.dto.request;

import lombok.Data;

@Data
public class ReviewApplicationDto {
    private ReviewAction action; // Allows the creator to Accept or Reject[cite: 3]
    
    public enum ReviewAction {
        ACCEPT, REJECT
    }
}

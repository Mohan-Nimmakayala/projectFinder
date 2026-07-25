package com.codegnan.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.codegnan.dto.request.ApplicationRequestDto;
import com.codegnan.dto.request.ReviewApplicationDto;
import com.codegnan.dto.response.ApplicationResponseDto;
import com.codegnan.service.ApplicationService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    // Workflow 4: Application Submission[cite: 3]
    @PostMapping("/roles/{roleId}/apply")
    public ResponseEntity<Void> applyForRole(
            @RequestHeader("UserId") Long applicantId,
            @PathVariable Long roleId,
            @RequestBody ApplicationRequestDto request) {
        // Submits an application with PENDING status[cite: 3]
        applicationService.submitApplication(applicantId, roleId, request);
        return new ResponseEntity<>(HttpStatus.CREATED);
    }

    // Workflow 4: Application Withdrawal[cite: 3]
    @PatchMapping("/applications/{applicationId}/withdraw")
    public ResponseEntity<Void> withdrawApplication(
            @RequestHeader("UserId") Long applicantId,
            @PathVariable Long applicationId) {
        // Student can withdraw before the creator reviews it[cite: 3]
        applicationService.withdrawApplication(applicantId, applicationId);
        return ResponseEntity.noContent().build();
    }

    // Workflow 5: Application Review Dashboard (Creator Side)[cite: 3]
    @GetMapping("/projects/{projectId}/applications")
    public ResponseEntity<List<ApplicationResponseDto>> getApplicationsForProject(
            @RequestHeader("UserId") Long creatorId,
            @PathVariable Long projectId) {
        // Groups applications by role for the creator to view profiles and cover notes[cite: 3]
        List<ApplicationResponseDto> applications = applicationService.getProjectApplications(creatorId, projectId);
        return ResponseEntity.ok(applications);
    }

    // Workflow 5: Accept or Reject Application[cite: 3]
    @PatchMapping("/applications/{applicationId}/review")
    public ResponseEntity<Void> reviewApplication(
            @RequestHeader("UserId") Long creatorId,
            @PathVariable Long applicationId,
            @RequestBody ReviewApplicationDto reviewDto) {
        // Atomically handles acceptance, creates team member, and checks if project locks into TEAM_FORMED[cite: 3]
        applicationService.reviewApplication(creatorId, applicationId, reviewDto);
        return ResponseEntity.noContent().build();
    }

    // Student Side: View my applications
    @GetMapping("/applications/my")
    public ResponseEntity<List<com.codegnan.dto.response.MyApplicationResponseDto>> getMyApplications(
            @RequestHeader("UserId") Long applicantId) {
        List<com.codegnan.dto.response.MyApplicationResponseDto> apps = applicationService.getMyApplications(applicantId);
        return ResponseEntity.ok(apps);
    }
}
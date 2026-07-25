package com.codegnan.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.codegnan.dto.request.ApplicationRequestDto;
import com.codegnan.dto.request.ReviewApplicationDto;
import com.codegnan.dto.response.ApplicationResponseDto;
import com.codegnan.entity.Application;
import com.codegnan.entity.Notification;
import com.codegnan.entity.Project;
import com.codegnan.entity.ProjectRole;
import com.codegnan.entity.TeamMember;
import com.codegnan.entity.User;
import com.codegnan.exception.RoleFilledException;
import com.codegnan.repository.ApplicationRepository;
import com.codegnan.repository.NotificationRepository;
import com.codegnan.repository.ProjectRepository;
import com.codegnan.repository.ProjectRoleRepository;
import com.codegnan.repository.StudentProfileRepository;
import com.codegnan.repository.StudentSkillRepository;
import com.codegnan.repository.TeamMemberRepository;
import com.codegnan.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final ProjectRoleRepository projectRoleRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final NotificationRepository notificationRepository;

    @Transactional
    public void submitApplication(Long applicantId, Long roleId, ApplicationRequestDto request) {
        ProjectRole role = projectRoleRepository.findById(roleId).orElseThrow();
        User applicant = userRepository.findById(applicantId).orElseThrow();

        // Cannot apply to a role that is already FILLED[cite: 3]
        if (role.getStatus() == ProjectRole.Status.FILLED) {
            throw new RoleFilledException("This role has no open slots remaining.");
        }

        Application application = new Application();
        application.setApplicant(applicant);
        application.setProjectRole(role);
        application.setCoverNote(request.getCoverNote());
        application.setStatus(Application.Status.PENDING); // Submitted with status PENDING[cite: 3]
        
        applicationRepository.save(application);

        // Notify Project Creator
        Notification notification = new Notification();
        notification.setUser(role.getProject().getCreator());
        notification.setType("APPLICATION_RECEIVED");
        notification.setMessage("New application received for role: " + role.getRoleName() + " in project: " + role.getProject().getTitle());
        notificationRepository.save(notification);
    }

    @Transactional
    public void withdrawApplication(Long applicantId, Long applicationId) {
        Application application = applicationRepository.findById(applicationId).orElseThrow();
        
        // Student can withdraw a PENDING application before creator reviews it[cite: 3]
        if (application.getStatus() == Application.Status.PENDING) {
            application.setStatus(Application.Status.WITHDRAWN);
            applicationRepository.save(application);
        } else {
            throw new RuntimeException("Cannot withdraw after review.");
        }
    }

    // Atomically executed in the same database transaction[cite: 3]
    @Transactional
    public void reviewApplication(Long creatorId, Long applicationId, ReviewApplicationDto reviewDto) {
        Application application = applicationRepository.findById(applicationId).orElseThrow();
        ProjectRole role = application.getProjectRole();
        Project project = role.getProject();

        if (reviewDto.getAction() == ReviewApplicationDto.ReviewAction.REJECT) {
            application.setStatus(Application.Status.REJECTED);
            applicationRepository.save(application);

            Notification notification = new Notification();
            notification.setUser(application.getApplicant());
            notification.setType("APPLICATION_REJECTED");
            notification.setMessage("Your application for role: " + role.getRoleName() + " in project: " + project.getTitle() + " was rejected.");
            notificationRepository.save(notification);
            return;
        }

        // Action is ACCEPT
        application.setStatus(Application.Status.ACCEPTED); // Flip status to ACCEPTED[cite: 3]
        applicationRepository.save(application);

        Notification notification = new Notification();
        notification.setUser(application.getApplicant());
        notification.setType("APPLICATION_ACCEPTED");
        notification.setMessage("Your application for role: " + role.getRoleName() + " in project: " + project.getTitle() + " was accepted!");
        notificationRepository.save(notification);

        // Create team_members row linking student to project and role[cite: 3]
        TeamMember teamMember = new TeamMember();
        teamMember.setProject(project);
        teamMember.setUser(application.getApplicant());
        teamMember.setProjectRole(role);
        teamMemberRepository.save(teamMember);

        // Increment filled_slots counter[cite: 3]
        role.setFilledSlots(role.getFilledSlots() + 1);

        // Check if filled_slots reaches total_slots[cite: 3]
        if (role.getFilledSlots().equals(role.getTotalSlots())) {
            role.setStatus(ProjectRole.Status.FILLED); // Role status flips to FILLED[cite: 3]
            
            // Auto-reject remaining PENDING applications for this role[cite: 3]
            List<Application> pendingApps = applicationRepository.findByProjectRoleIdAndStatus(role.getId(), Application.Status.PENDING);
            for (Application pendingApp : pendingApps) {
                pendingApp.setStatus(Application.Status.REJECTED);
                applicationRepository.save(pendingApp);

                Notification rejectNotification = new Notification();
                rejectNotification.setUser(pendingApp.getApplicant());
                rejectNotification.setType("APPLICATION_REJECTED");
                rejectNotification.setMessage("Your application for role: " + role.getRoleName() + " in project: " + project.getTitle() + " was automatically rejected because all slots were filled.");
                notificationRepository.save(rejectNotification);
            }
        }
        projectRoleRepository.save(role);

        // Check if ALL roles across the project have status FILLED[cite: 3]
        List<ProjectRole> allRoles = projectRoleRepository.findByProjectId(project.getId());
        boolean allFilled = allRoles.stream().allMatch(r -> r.getStatus() == ProjectRole.Status.FILLED);

        if (allFilled) {
            // Auto-update to TEAM_FORMED and lock project[cite: 3]
            project.setStatus(Project.Status.TEAM_FORMED);
            projectRepository.save(project);
        }
    }
    
    public List<ApplicationResponseDto> getProjectApplications(Long creatorId, Long projectId) {
        // 1. Validate the project and creator
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        
        if (!project.getCreator().getId().equals(creatorId)) {
            throw new RuntimeException("Unauthorized: You are not the creator of this project.");
        }

        // 2. Get all roles for this project
        List<ProjectRole> roles = projectRoleRepository.findByProjectId(projectId);
        List<ApplicationResponseDto> responseList = new java.util.ArrayList<>();

        // 3. Loop through roles and fetch applications
        for (ProjectRole role : roles) {
            List<Application> applications = applicationRepository.findByProjectRoleId(role.getId());

            for (Application app : applications) {
                ApplicationResponseDto dto = new ApplicationResponseDto();
                dto.setApplicationId(app.getId());
                dto.setRoleName(role.getRoleName()); // Grouped by role[cite: 3]
                dto.setCoverNote(app.getCoverNote()); // The submitted cover note[cite: 3]
                dto.setStatus(app.getStatus().name());

                // 4. Fetch the applicant's full profile[cite: 3]
                ApplicationResponseDto.ApplicantProfileDto profileDto = new ApplicationResponseDto.ApplicantProfileDto();
                profileDto.setUserId(app.getApplicant().getId());
                profileDto.setName(app.getApplicant().getName());

                // Find profile if it exists (soft gate ensures it should)
                studentProfileRepository.findByUserId(app.getApplicant().getId()).ifPresent(profile -> {
                    profileDto.setBio(profile.getBio());
                    profileDto.setCollege(profile.getCollege());
                    profileDto.setGithubUrl(profile.getGithubUrl());
                    profileDto.setLinkedinUrl(profile.getLinkedinUrl());

                    // Fetch skills for the profile
                    List<String> skills = studentSkillRepository.findByStudentProfileId(profile.getId())
                            .stream()
                            .map(studentSkill -> studentSkill.getSkill().getName())
                            .toList();
                    profileDto.setSkills(skills);
                });

                dto.setApplicant(profileDto);
                responseList.add(dto);
            }
        }

        return responseList;
    }

    public List<com.codegnan.dto.response.MyApplicationResponseDto> getMyApplications(Long applicantId) {
        List<Application> applications = applicationRepository.findByApplicantId(applicantId);
        List<com.codegnan.dto.response.MyApplicationResponseDto> responseList = new java.util.ArrayList<>();
        for (Application app : applications) {
            com.codegnan.dto.response.MyApplicationResponseDto dto = new com.codegnan.dto.response.MyApplicationResponseDto();
            dto.setId(app.getId());
            dto.setProjectId(app.getProjectRole().getProject().getId());
            dto.setRoleId(app.getProjectRole().getId());
            dto.setRoleName(app.getProjectRole().getRoleName());
            dto.setStatus(app.getStatus().name());
            dto.setCoverNote(app.getCoverNote());

            com.codegnan.dto.response.MyApplicationResponseDto.ProjectSummary ps = new com.codegnan.dto.response.MyApplicationResponseDto.ProjectSummary();
            ps.setId(app.getProjectRole().getProject().getId());
            ps.setTitle(app.getProjectRole().getProject().getTitle());
            ps.setStatus(app.getProjectRole().getProject().getStatus().name());
            dto.setProject(ps);
            
            responseList.add(dto);
        }
        return responseList;
    }
}

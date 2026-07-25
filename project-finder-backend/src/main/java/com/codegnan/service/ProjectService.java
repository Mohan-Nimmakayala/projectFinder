package com.codegnan.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.codegnan.dto.request.ProjectCreateRequestDto;
import com.codegnan.dto.request.ProjectStatusUpdateDto;
import com.codegnan.dto.response.ProjectCardResponseDto;
import com.codegnan.dto.response.ProjectDetailResponseDto;
import com.codegnan.entity.Category;
import com.codegnan.entity.Project;
import com.codegnan.entity.ProjectRole;
import com.codegnan.entity.TeamMember;
import com.codegnan.entity.User;
import com.codegnan.exception.ProfileIncompleteException;
import com.codegnan.exception.UnauthorizedActionException;
import com.codegnan.repository.CategoryRepository;
import com.codegnan.repository.ProjectRepository;
import com.codegnan.repository.ProjectRoleRepository;
import com.codegnan.repository.ProjectRoleSkillRepository;
import com.codegnan.repository.SkillRepository;
import com.codegnan.repository.StudentProfileRepository;
import com.codegnan.repository.TeamMemberRepository;
import com.codegnan.repository.UserRepository;
import com.codegnan.entity.ProjectRoleSkill;
import com.codegnan.entity.Skill;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectRoleRepository projectRoleRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final SkillRepository skillRepository;
    private final ProjectRoleSkillRepository projectRoleSkillRepository;
    private final AdminService adminService;

    @Transactional
    public ProjectDetailResponseDto createProject(Long creatorId, ProjectCreateRequestDto request) {
        studentProfileRepository.findByUserId(creatorId)
                .orElseThrow(() -> new ProfileIncompleteException("You must complete your profile before creating a project."));

        User creator = userRepository.findById(creatorId).orElseThrow();
        Category category = categoryRepository.findById(request.getCategoryId()).orElseThrow();

        Project project = new Project();
        project.setTitle(request.getTitle());
        project.setDescription(request.getDescription());
        project.setCreator(creator);
        project.setCategory(category);
        project.setStatus(Project.Status.OPEN); 
        
        project = projectRepository.save(project);

        for (ProjectCreateRequestDto.RoleDto roleDto : request.getRoles()) {
            ProjectRole role = new ProjectRole();
            role.setProject(project);
            role.setRoleName(roleDto.getName());
            role.setDescription(roleDto.getDescription());
            role.setTotalSlots(roleDto.getSlotCount());
            role.setFilledSlots(0);
            role.setStatus(ProjectRole.Status.OPEN);
            role = projectRoleRepository.save(role);

            if (roleDto.getRequiredSkillIds() != null) {
                for (Long skillId : roleDto.getRequiredSkillIds()) {
                    Skill skill = skillRepository.findById(skillId).orElse(null);
                    if (skill != null) {
                        ProjectRoleSkill prs = new ProjectRoleSkill();
                        prs.setProjectRole(role);
                        prs.setSkill(skill);
                        projectRoleSkillRepository.save(prs);
                    }
                }
            }
        }
        
        // Return the newly created project using the helper method below
        return getProjectDetails(project.getId());
    }
    
    @Transactional(readOnly = true)
    public ProjectDetailResponseDto getProjectDetails(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        return mapToProjectDetailDto(project);
    }

    // Helper method to map the raw Database entity to the clean DTO
    private ProjectDetailResponseDto mapToProjectDetailDto(Project project) {
        ProjectDetailResponseDto dto = new ProjectDetailResponseDto();
        dto.setId(project.getId());
        dto.setTitle(project.getTitle());
        dto.setDescription(project.getDescription());
        dto.setDomain(project.getCategory().getName());
        dto.setCreatorName(project.getCreator().getName());
        dto.setStatus(project.getStatus().name());

        // 1. Map the Roles
        List<ProjectRole> roles = projectRoleRepository.findByProjectId(project.getId());
        List<ProjectDetailResponseDto.RoleDetailDto> roleDtos = roles.stream().map(role -> {
            ProjectDetailResponseDto.RoleDetailDto roleDto = new ProjectDetailResponseDto.RoleDetailDto();
            roleDto.setId(role.getId());
            roleDto.setRoleName(role.getRoleName());
            roleDto.setDescription(role.getDescription());
            roleDto.setTotalSlots(role.getTotalSlots());
            roleDto.setFilledSlots(role.getFilledSlots());
            
            List<String> requiredSkills = projectRoleSkillRepository.findByProjectRoleId(role.getId()).stream()
                    .map(prs -> prs.getSkill().getName())
                    .toList();
            roleDto.setRequiredSkills(requiredSkills);
            
            return roleDto;
        }).toList();
        dto.setRoles(roleDtos);

        // 2. Map the existing Team Members
        List<TeamMember> teamMembers = teamMemberRepository.findByProjectId(project.getId());
        if (teamMembers != null) {
            List<ProjectDetailResponseDto.TeamMemberDto> memberDtos = teamMembers.stream().map(member -> {
                ProjectDetailResponseDto.TeamMemberDto memberDto = new ProjectDetailResponseDto.TeamMemberDto();
                memberDto.setName(member.getUser().getName());
                memberDto.setRoleName(member.getProjectRole().getRoleName());
                return memberDto;
            }).toList();
            dto.setTeamMembers(memberDtos);
        }

        return dto;
    }

    public List<ProjectCardResponseDto> getBrowseFeed(String keyword, Long categoryId) {
        List<Project> projects;

        // 1. Fetch projects based on keyword search or just get all OPEN projects
        if (keyword != null && !keyword.isEmpty()) {
            projects = projectRepository.searchOpenProjectsByKeyword(keyword);
        } else {
            projects = projectRepository.findByStatus(Project.Status.OPEN);
        }

        // 2. Filter by category if a categoryId was provided in the request
        if (categoryId != null) {
            projects = projects.stream()
                    .filter(project -> project.getCategory().getId().equals(categoryId))
                    .toList();
        }

        // 3. Map the raw database entities into the DTOs expected by the React frontend
        return projects.stream()
                .map(this::mapToProjectCardDto)
                .toList();
    }

    // Helper method to handle the mapping logic cleanly
    private ProjectCardResponseDto mapToProjectCardDto(Project project) {
        ProjectCardResponseDto dto = new ProjectCardResponseDto();
        dto.setId(project.getId());
        dto.setTitle(project.getTitle());
        dto.setDomain(project.getCategory().getName());
        dto.setCreatorName(project.getCreator().getName());

        // Fetch the roles for this project to calculate open slots
        List<ProjectRole> roles = projectRoleRepository.findByProjectId(project.getId());
        
        List<ProjectCardResponseDto.RoleSummaryDto> roleSummaries = roles.stream().map(role -> {
            ProjectCardResponseDto.RoleSummaryDto roleDto = new ProjectCardResponseDto.RoleSummaryDto();
            roleDto.setRoleName(role.getRoleName());
            roleDto.setOpenSlots(role.getTotalSlots() - role.getFilledSlots()); // Calculate remaining slots
            return roleDto;
        }).toList();

        dto.setRequiredRoles(roleSummaries);
        return dto;
    }

    public List<ProjectCardResponseDto> getMyCreatedProjects(Long creatorId) {
        return projectRepository.findByCreatorId(creatorId).stream()
                .map(this::mapToProjectCardDto)
                .toList();
    }

    public List<ProjectCardResponseDto> getMyJoinedProjects(Long userId) {
        return teamMemberRepository.findByUserId(userId).stream()
                .map(TeamMember::getProject)
                .distinct()
                .map(this::mapToProjectCardDto)
                .toList();
    }

    @Transactional
    public void updateProjectStatus(Long creatorId, Long projectId, ProjectStatusUpdateDto updateDto) {
        Project project = projectRepository.findById(projectId).orElseThrow();
        
        // Creator manually controls status lifecycle: IN_PROGRESS, COMPLETED, or ABANDONED[cite: 3]
        project.setStatus(Project.Status.valueOf(updateDto.getStatus()));
        
        if (updateDto.getOutcomeUrl() != null) {
            project.setOutcomeUrl(updateDto.getOutcomeUrl()); // Optionally add outcome URL or GitHub link[cite: 3]
        }
        
        projectRepository.save(project);
    }

    @Transactional
    public void deleteProject(Long creatorId, Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        if (!project.getCreator().getId().equals(creatorId)) {
            throw new UnauthorizedActionException("Only the project creator can delete this project.");
        }

        adminService.cascadeDeleteProject(project);
    }
}

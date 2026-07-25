package com.codegnan.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.codegnan.dto.response.AdminProjectDto;
import com.codegnan.dto.response.AdminUserDto;
import com.codegnan.dto.response.StatsResponseDto;
import com.codegnan.entity.Category;
import com.codegnan.entity.Project;
import com.codegnan.entity.ProjectRole;
import com.codegnan.entity.Skill;
import com.codegnan.entity.User;
import com.codegnan.repository.ApplicationRepository;
import com.codegnan.repository.CategoryRepository;
import com.codegnan.repository.ProjectRepository;
import com.codegnan.repository.ProjectRoleRepository;
import com.codegnan.repository.ProjectRoleSkillRepository;
import com.codegnan.repository.SkillRepository;
import com.codegnan.repository.TeamMemberRepository;
import com.codegnan.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final SkillRepository skillRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final ApplicationRepository applicationRepository;
    private final ProjectRoleRepository projectRoleRepository;
    private final ProjectRoleSkillRepository projectRoleSkillRepository;
    private final TeamMemberRepository teamMemberRepository;

    // Skills
    public List<Skill> getAllSkills() {
        return skillRepository.findAll();
    }

    @Transactional
    public Skill addSkill(String name, String category) {
        Skill skill = new Skill();
        skill.setName(name);
        skill.setCategory(category);
        skill.setIsActive(true);
        return skillRepository.save(skill);
    }

    @Transactional
    public Skill toggleSkillActive(Long skillId) {
        Skill skill = skillRepository.findById(skillId).orElseThrow();
        skill.setIsActive(!skill.getIsActive());
        return skillRepository.save(skill);
    }

    // Categories
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Transactional
    public Category addCategory(String name) {
        Category category = new Category();
        category.setName(name);
        category.setIsActive(true);
        return categoryRepository.save(category);
    }

    @Transactional
    public Category toggleCategoryActive(Long categoryId) {
        Category category = categoryRepository.findById(categoryId).orElseThrow();
        category.setIsActive(!category.getIsActive());
        return categoryRepository.save(category);
    }

    // Users
    public List<AdminUserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToAdminUserDto)
                .toList();
    }

    @Transactional
    public AdminUserDto toggleUserSuspend(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        user.setStatus(user.getStatus() == User.Status.ACTIVE ? User.Status.SUSPENDED : User.Status.ACTIVE);
        return mapToAdminUserDto(userRepository.save(user));
    }

    private AdminUserDto mapToAdminUserDto(User user) {
        AdminUserDto dto = new AdminUserDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole().name());
        dto.setStatus(user.getStatus().name());
        return dto;
    }

    // Projects
    public List<AdminProjectDto> getAllProjects() {
        return projectRepository.findAll().stream()
                .map(this::mapToAdminProjectDto)
                .toList();
    }

    @Transactional
    public void removeProject(Long projectId) {
        Project project = projectRepository.findById(projectId).orElseThrow();
        cascadeDeleteProject(project);
    }

    /**
     * Cascade-deletes all entities referencing a project before deleting the project itself.
     * Order matters: applications → team_members → role_skills → roles → project.
     */
    public void cascadeDeleteProject(Project project) {
        List<ProjectRole> roles = projectRoleRepository.findByProjectId(project.getId());

        for (ProjectRole role : roles) {
            // Delete applications referencing this role
            applicationRepository.deleteAll(applicationRepository.findByProjectRoleId(role.getId()));
            // Delete role-skill mappings
            projectRoleSkillRepository.deleteAll(projectRoleSkillRepository.findByProjectRoleId(role.getId()));
        }

        // Delete team members
        teamMemberRepository.deleteAll(teamMemberRepository.findByProjectId(project.getId()));

        // Delete roles
        projectRoleRepository.deleteAll(roles);

        // Delete the project
        projectRepository.delete(project);
    }

    private AdminProjectDto mapToAdminProjectDto(Project project) {
        AdminProjectDto dto = new AdminProjectDto();
        dto.setId(project.getId());
        dto.setTitle(project.getTitle());
        dto.setCategoryName(project.getCategory().getName());
        dto.setCreatorName(project.getCreator().getName());
        dto.setCreatorId(project.getCreator().getId());
        dto.setStatus(project.getStatus().name());
        return dto;
    }

    // Stats
    public StatsResponseDto getPlatformStats() {
        StatsResponseDto dto = new StatsResponseDto();
        dto.setTotalProjects(projectRepository.count());
        dto.setActiveTeams(
            projectRepository.findByStatus(Project.Status.TEAM_FORMED).size() +
            projectRepository.findByStatus(Project.Status.IN_PROGRESS).size()
        );
        dto.setTotalStudents(userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.STUDENT).count());

        LocalDateTime oneWeekAgo = LocalDateTime.now().minusDays(7);
        dto.setApplicationsThisWeek(applicationRepository.findAll().stream()
                .filter(a -> a.getAppliedAt() != null && a.getAppliedAt().isAfter(oneWeekAgo))
                .count());

        return dto;
    }
}

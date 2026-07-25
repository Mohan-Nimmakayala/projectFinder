package com.codegnan.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codegnan.entity.TeamMember;

public interface TeamMemberRepository extends JpaRepository<TeamMember, Long> {
    // Used on the project detail page to show accepted team members
    List<TeamMember> findByProjectId(Long projectId);
    
    // Used to show projects a student has successfully joined / completed on their portfolio
    List<TeamMember> findByUserId(Long userId);
}
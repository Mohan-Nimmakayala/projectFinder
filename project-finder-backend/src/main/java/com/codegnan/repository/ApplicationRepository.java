package com.codegnan.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codegnan.entity.Application;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    // Creator Side: Fetch all applications for a specific role to review them
    List<Application> findByProjectRoleId(Long projectRoleId);

    // Creator Side: Fetch all PENDING applications for a role to auto-reject when slots fill up
    List<Application> findByProjectRoleIdAndStatus(Long projectRoleId, Application.Status status);

    // Student Side: View all their submitted applications
    List<Application> findByApplicantId(Long applicantId);
    
    // Prevents duplicate applications to the same role (one application per role per student)
    Optional<Application> findByApplicantIdAndProjectRoleId(Long applicantId, Long projectRoleId);
}
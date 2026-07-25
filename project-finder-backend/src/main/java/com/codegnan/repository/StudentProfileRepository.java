package com.codegnan.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codegnan.entity.StudentProfile;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {
    // Used for the "soft gate" check to see if a user has completed their profile before project creation
    Optional<StudentProfile> findByUserId(Long userId);
}

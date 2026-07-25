package com.codegnan.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codegnan.entity.Skill;

public interface SkillRepository extends JpaRepository<Skill, Long> {
    // Fetches the active master skill tags managed by the admin for the frontend selector
    List<Skill> findByIsActiveTrue();
    Optional<Skill> findByName(String name);
}

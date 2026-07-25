package com.codegnan.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codegnan.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    // Fetches active project domains managed by the admin
    List<Category> findByIsActiveTrue();
}
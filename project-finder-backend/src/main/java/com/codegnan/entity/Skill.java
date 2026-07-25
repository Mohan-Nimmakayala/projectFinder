package com.codegnan.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "skills")
public class Skill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; //[cite: 2]

    @Column(nullable = false, length = 100, unique = true)
    private String name; //[cite: 2]

    @Column(length = 100)
    private String category; //[cite: 2]

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true; //[cite: 2]
}
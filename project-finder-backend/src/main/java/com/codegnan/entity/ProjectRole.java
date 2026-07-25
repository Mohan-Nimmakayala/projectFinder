package com.codegnan.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "project_roles")
public class ProjectRole {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; 

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "role_name", nullable = false, length = 100)
    private String roleName; 

    @Column(columnDefinition = "TEXT")
    private String description; 

    @Column(name = "total_slots", nullable = false)
    private Integer totalSlots = 1; 

    @Column(name = "filled_slots", nullable = false)
    private Integer filledSlots = 0; 

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.OPEN; 

    public enum Status { OPEN, FILLED } 
}
package com.codegnan.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SeedController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/api/seed-more")
    public String seedMore() {
        try {
            jdbcTemplate.execute("INSERT INTO projects (creator_id, category_id, title, description, outcome_url, status) VALUES " +
                "(2, 3, 'Health Prediction AI', 'A machine learning model to predict common illnesses based on symptom input. Requires data scientists and backend engineers.', NULL, 'OPEN'), " +
                "(3, 7, 'DeFi Staking Dashboard', 'A decentralized finance app for staking tokens and viewing yields. Looking for smart contract and React developers.', NULL, 'OPEN'), " +
                "(1, 5, 'University Portal Redesign', 'A complete UI/UX overhaul of the university student portal. Needs Figma designers and frontend developers.', NULL, 'OPEN'), " +
                "(2, 2, 'Multiplayer Mobile Trivia', 'A real-time multiplayer trivia game built with Node.js. Need Android devs and UI designers.', NULL, 'OPEN');");

            jdbcTemplate.execute("INSERT INTO project_roles (project_id, role_name, description, total_slots, filled_slots, status) VALUES " +
                "(4, 'Data Scientist', 'Build the ML model using Python and Scikit-learn/TensorFlow.', 2, 0, 'OPEN'), " +
                "(4, 'Backend Engineer', 'Develop the REST API to serve the ML model predictions.', 1, 0, 'OPEN'), " +
                "(5, 'Smart Contract Dev', 'Write and audit Solidity smart contracts for the staking logic.', 1, 0, 'OPEN'), " +
                "(5, 'React Developer', 'Build the Web3 integration dashboard using React and Ethers.js.', 1, 0, 'OPEN'), " +
                "(6, 'UI/UX Designer', 'Create user flows and high-fidelity prototypes in Figma.', 2, 0, 'OPEN'), " +
                "(7, 'Android Developer', 'Develop the core app in Kotlin.', 1, 0, 'OPEN'), " +
                "(7, 'UI Designer', 'Create character sprites and UI assets for the game.', 1, 0, 'OPEN');");

            jdbcTemplate.execute("INSERT INTO project_role_skills (project_role_id, skill_id) VALUES " +
                "(5, 24), (6, 12), (6, 8), (7, 24), (8, 1), (9, 14), (10, 21), (11, 15);");

            return "Seeded successfully!";
        } catch (Exception e) {
            return "Failed: " + e.getMessage();
        }
    }
}

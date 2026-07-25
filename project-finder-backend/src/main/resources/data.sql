CREATE DATABASE IF NOT EXISTS projectFinder_db;
USE projectFinder_db;

-- 1. USERS
CREATE TABLE users (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL,
    password   VARCHAR(255) NOT NULL,
    role       ENUM('STUDENT','ADMIN') NOT NULL DEFAULT 'STUDENT',
    status     ENUM('ACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
                         ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email)
);

-- 2. STUDENT PROFILES
-- Separate from users so auth stays lean.
-- A profile row is created after registration when student fills details.
CREATE TABLE student_profiles (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    user_id      BIGINT       NOT NULL,
    bio          TEXT         NULL,
    college      VARCHAR(200) NULL,
    year_of_study ENUM('1st','2nd','3rd','4th','Alumni') NULL,
    github_url   VARCHAR(300) NULL,
    linkedin_url VARCHAR(300) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_profile_user (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 3. SKILLS (master list managed by admin)
CREATE TABLE skills (
    id        BIGINT      NOT NULL AUTO_INCREMENT,
    name      VARCHAR(100) NOT NULL,
    category  VARCHAR(100) NULL,
    is_active BOOLEAN     NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id),
    UNIQUE KEY uq_skill_name (name)
);

-- 4. STUDENT SKILLS (student profile <-> skills junction)
CREATE TABLE student_skills (
    id                 BIGINT NOT NULL AUTO_INCREMENT,
    student_profile_id BIGINT NOT NULL,
    skill_id           BIGINT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_student_skill (student_profile_id, skill_id),
    FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id),
    FOREIGN KEY (skill_id)           REFERENCES skills(id)
);

-- 5. CATEGORIES (project domains managed by admin)
CREATE TABLE categories (
    id        BIGINT       NOT NULL AUTO_INCREMENT,
    name      VARCHAR(100) NOT NULL,
    is_active BOOLEAN      NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id)
);

-- 6. PROJECTS
CREATE TABLE projects (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    creator_id  BIGINT       NOT NULL,
    category_id BIGINT       NOT NULL,
    title       VARCHAR(200) NOT NULL,
    description TEXT         NOT NULL,
    outcome_url VARCHAR(300) NULL,
    status      ENUM('OPEN','TEAM_FORMED','IN_PROGRESS',
                     'COMPLETED','ABANDONED') NOT NULL DEFAULT 'OPEN',
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
                         ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (creator_id)  REFERENCES users(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- 7. PROJECT ROLES
-- Each project lists the roles it needs.
-- filled_slots increments when an application is accepted.
-- status flips to FILLED when filled_slots = total_slots.
CREATE TABLE project_roles (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    project_id  BIGINT       NOT NULL,
    role_name   VARCHAR(100) NOT NULL,
    description TEXT         NULL,
    total_slots INT          NOT NULL DEFAULT 1,
    filled_slots INT         NOT NULL DEFAULT 0,
    status      ENUM('OPEN','FILLED') NOT NULL DEFAULT 'OPEN',
    PRIMARY KEY (id),
    FOREIGN KEY (project_id) REFERENCES projects(id)
);

-- 8. PROJECT ROLE SKILLS (project_roles <-> skills junction)
-- Skills required for a specific role on a project
CREATE TABLE project_role_skills (
    id              BIGINT NOT NULL AUTO_INCREMENT,
    project_role_id BIGINT NOT NULL,
    skill_id        BIGINT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_role_skill (project_role_id, skill_id),
    FOREIGN KEY (project_role_id) REFERENCES project_roles(id),
    FOREIGN KEY (skill_id)        REFERENCES skills(id)
);

-- 9. APPLICATIONS
-- One student can apply to multiple roles across projects
-- but only once per role (enforced by unique constraint).
-- Acceptance is handled transactionally in ApplicationService.
CREATE TABLE applications (
    id              BIGINT NOT NULL AUTO_INCREMENT,
    applicant_id    BIGINT NOT NULL,
    project_role_id BIGINT NOT NULL,
    cover_note      TEXT   NULL,
    status          ENUM('PENDING','ACCEPTED',
                         'REJECTED','WITHDRAWN') NOT NULL DEFAULT 'PENDING',
    applied_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
                         ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_application (applicant_id, project_role_id),
    FOREIGN KEY (applicant_id)    REFERENCES users(id),
    FOREIGN KEY (project_role_id) REFERENCES project_roles(id)
);

-- 10. TEAM MEMBERS
-- Created when an application is accepted.
-- This is the source of truth for team composition.
-- Separate from applications so team queries are fast and clean.
CREATE TABLE team_members (
    id              BIGINT   NOT NULL AUTO_INCREMENT,
    project_id      BIGINT   NOT NULL,
    user_id         BIGINT   NOT NULL,
    project_role_id BIGINT   NOT NULL,
    joined_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_team_member (project_id, user_id),
    FOREIGN KEY (project_id)      REFERENCES projects(id),
    FOREIGN KEY (user_id)         REFERENCES users(id),
    FOREIGN KEY (project_role_id) REFERENCES project_roles(id)
);

-- 11. NOTIFICATIONS
CREATE TABLE notifications (
    id         BIGINT   NOT NULL AUTO_INCREMENT,
    user_id    BIGINT   NOT NULL,
    type       VARCHAR(60) NOT NULL,
    message    TEXT     NOT NULL,
    is_read    BOOLEAN  NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);


-- ============================================================
-- INSERT DATA
-- ============================================================

-- Users (all passwords = BCrypt hash of 'Test@1234')
INSERT INTO users (name, email, password, role, status) VALUES
('Mohan Raju',    'mohan.raju@gmail.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVyba04/26', 'STUDENT', 'ACTIVE'),
('Sneha Reddy',   'sneha.reddy@gmail.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVyba04/26', 'STUDENT', 'ACTIVE'),
('Arjun Patel',   'arjun.patel@gmail.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVyba04/26', 'STUDENT', 'ACTIVE'),
('Divya Sharma',  'divya.sharma@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVyba04/26', 'STUDENT', 'ACTIVE'),
('Kiran Nair',    'kiran.nair@gmail.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVyba04/26', 'STUDENT', 'ACTIVE'),
('Ravi Teja',     'ravi.teja@gmail.com',    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVyba04/26', 'STUDENT', 'ACTIVE'),
('Platform Admin','admin@ptf.com',          '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVyba04/26', 'ADMIN',   'ACTIVE');

-- Student Profiles
INSERT INTO student_profiles (user_id, bio, college, year_of_study, github_url, linkedin_url) VALUES
(1, 'Full stack dev passionate about building real-world apps.',  'ANITS Visakhapatnam', '4th',    'https://github.com/mohanraju',  'https://linkedin.com/in/mohanraju'),
(2, 'Frontend enthusiast who loves clean UI and good UX.',        'GITAM Visakhapatnam', '3rd',    'https://github.com/snehareddy', 'https://linkedin.com/in/snehareddy'),
(3, 'Backend dev with interest in system design.',                'RGUKT Nuzvid',        '4th',    'https://github.com/arjunpatel', 'https://linkedin.com/in/arjunpatel'),
(4, 'Interested in UI/UX design and frontend development.',       'ANITS Visakhapatnam', '3rd',    'https://github.com/divyas',     'https://linkedin.com/in/divyasharma'),
(5, 'Loves working on mobile apps and cross-platform tools.',     'MVGR Vizianagaram',   '4th',    'https://github.com/kirannair',  'https://linkedin.com/in/kirannair'),
(6, 'DevOps and cloud enthusiast, AWS certified.',                'JNTUK Kakinada',      'Alumni', 'https://github.com/raviteja',   'https://linkedin.com/in/raviteja');

-- Skills (admin managed)
INSERT INTO skills (name, category, is_active) VALUES
-- Frontend
('ReactJS',            'Frontend',   TRUE),
('AngularJS',          'Frontend',   TRUE),
('VueJS',              'Frontend',   TRUE),
('HTML/CSS',           'Frontend',   TRUE),
('JavaScript',         'Frontend',   TRUE),
-- Backend
('Java',               'Backend',    TRUE),
('Spring Boot',        'Backend',    TRUE),
('MySQL',              'Backend',    TRUE),
('FastAPI',            'Backend',    TRUE),
('Flask',              'Backend',    TRUE),
('Django',             'Backend',    TRUE),
('Node.js',            'Backend',    TRUE),
('ExpressJS',          'Backend',    TRUE),
-- Design
('Figma',              'Design',     TRUE),
('UI/UX Design',       'Design',     TRUE),
('Adobe Photoshop',    'Design',     TRUE),
('Adobe Illustrator',  'Design',     TRUE),
('CorelDRAW',          'Design',     TRUE),
-- Mobile
('Android',            'Mobile',     TRUE),
('Flutter',            'Mobile',     TRUE),
('Kotlin',             'Mobile',     TRUE),
-- Data/AI
('Python',             'Data/AI',    TRUE),
('MS Excel',           'Data/AI',    TRUE),
('Power BI',           'Data/AI',    TRUE),
('Tableau',            'Data/AI',    TRUE),
-- DevOps
('AWS',                'DevOps',     TRUE),
('Docker',             'DevOps',     TRUE),
-- Tools
('Git',                'Tools',      TRUE),
-- Automation
('RPA (UiPath)',       'Automation', TRUE),
('Python Automation',  'Automation', TRUE),
('N8N',                'Automation', TRUE),
('Zapier',             'Automation', TRUE),
('Selenium',           'Automation', TRUE),
('AI Agents',          'Automation', TRUE),
-- Embedded / Robotics
('Arduino',            'Embedded/Robotics', TRUE),
('Raspberry Pi',       'Embedded/Robotics', TRUE),
('IoT',                'Embedded/Robotics', TRUE),
-- ECE / EEE
('MATLAB',             'ECE/EEE',    TRUE),
('PLC Programming',    'ECE/EEE',    TRUE),
('Embedded C',         'ECE/EEE',    TRUE),
('VLSI Design',        'ECE/EEE',    TRUE),
('PCB Design',         'ECE/EEE',    TRUE),
('Circuit Design',     'ECE/EEE',    TRUE),
('Power Electronics',  'ECE/EEE',    TRUE),
-- Mechanical
('AutoCAD',            'Mechanical', TRUE),
('SolidWorks',         'Mechanical', TRUE),
('CATIA',              'Mechanical', TRUE),
('ANSYS',              'Mechanical', TRUE),
-- Editing / Media
('Adobe Premiere Pro', 'Editing',    TRUE),
('Adobe After Effects','Editing',    TRUE),
('DaVinci Resolve',    'Editing',    TRUE),
('Canva',              'Editing',    TRUE);

-- Student Skills
-- Mohan: Java, Spring Boot, MySQL, ReactJS, Git
INSERT INTO student_skills (student_profile_id, skill_id) VALUES
(1,6),(1,7),(1,8),(1,1),(1,28);
-- Sneha: ReactJS, HTML/CSS, JavaScript, Figma
INSERT INTO student_skills (student_profile_id, skill_id) VALUES
(2,1),(2,4),(2,5),(2,14);
-- Arjun: Java, Spring Boot, MySQL, Git
INSERT INTO student_skills (student_profile_id, skill_id) VALUES
(3,6),(3,7),(3,8),(3,28);
-- Divya: Figma, UI/UX, HTML/CSS, JavaScript
INSERT INTO student_skills (student_profile_id, skill_id) VALUES
(4,14),(4,15),(4,4),(4,5);
-- Kiran: Flutter, Android, Figma
INSERT INTO student_skills (student_profile_id, skill_id) VALUES
(5,20),(5,19),(5,14);
-- Ravi: AWS, Docker, Java, Git
INSERT INTO student_skills (student_profile_id, skill_id) VALUES
(6,26),(6,27),(6,6),(6,28);

-- Categories
INSERT INTO categories (name, is_active) VALUES
('Web Development',       TRUE),
('Mobile App',             TRUE),
('Data Analytics',         TRUE),
('DevOps / Cloud',         TRUE),
('UI/UX Design',           TRUE),
('Open Source Tool',       TRUE),
('Automation / RPA',       TRUE),
('Embedded / Robotics',    TRUE),
('Electronics (ECE/EEE)',  TRUE),
('Mechanical Design',      TRUE),
('Video / Photo Editing',  TRUE);

-- Projects
-- Project 1: Mohan creates a web app, needs frontend dev and a designer
-- Project 2: Arjun creates a mobile app, needs Flutter dev (TEAM_FORMED)
-- Project 3: Sneha creates an open source tool, needs backend dev
INSERT INTO projects (creator_id, category_id, title, description, outcome_url, status) VALUES
(1, 1,
 'Campus Lost & Found Web App',
 'A web platform where college students can post lost items and found items. System suggests matches using keyword comparison. Built with Spring Boot and ReactJS.',
 NULL, 'OPEN'),
(3, 2,
 'Student Attendance Tracker Mobile App',
 'A Flutter app for students to track their own attendance across subjects, get low attendance alerts, and share timetables with friends.',
 'https://github.com/arjunpatel/attendance-app', 'COMPLETED'),
(2, 6,
 'Open Source Resume Builder CLI Tool',
 'A command-line tool where students input their details through prompts and the tool generates a formatted resume PDF. Built with Java and Apache PDFBox.',
 NULL, 'OPEN');

-- Project Roles
-- Project 1 (Lost & Found): needs 1 Frontend Developer, 1 UI Designer
-- Project 2 (Attendance App): needed 1 Flutter Developer (now FILLED + COMPLETED)
-- Project 3 (Resume Builder): needs 1 Backend Developer
INSERT INTO project_roles (project_id, role_name, description, total_slots, filled_slots, status) VALUES
(1, 'Frontend Developer',
    'Build React components for the lost/found feed, item detail page, and match suggestion UI.',
    1, 0, 'OPEN'),
(1, 'UI/UX Designer',
    'Design wireframes and Figma prototypes for the platform. Collaborate with frontend dev for implementation.',
    1, 0, 'OPEN'),
(2, 'Flutter Developer',
    'Build the mobile UI and integrate with the backend REST APIs for attendance data.',
    1, 1, 'FILLED'),
(3, 'Backend Developer',
    'Build the Java CLI logic, integrate Apache PDFBox for PDF generation, and handle input validation.',
    1, 0, 'OPEN');

-- Project Role Skills
-- Role 1 (Frontend Dev): ReactJS, JavaScript, HTML/CSS
INSERT INTO project_role_skills (project_role_id, skill_id) VALUES
(1,1),(1,5),(1,4);
-- Role 2 (UI Designer): Figma, UI/UX Design
INSERT INTO project_role_skills (project_role_id, skill_id) VALUES
(2,14),(2,15);
-- Role 3 (Flutter Dev): Flutter, Android, Figma
INSERT INTO project_role_skills (project_role_id, skill_id) VALUES
(3,20),(3,19),(3,14);
-- Role 4 (Backend Dev): Java, Git, Spring Boot
INSERT INTO project_role_skills (project_role_id, skill_id) VALUES
(4,6),(4,28),(4,7);

-- Applications
-- Sneha applies to Role 1 (Frontend Dev on Lost & Found) - PENDING
-- Divya applies to Role 2 (UI Designer on Lost & Found) - ACCEPTED
-- Kiran applied to Role 3 (Flutter Dev on Attendance App) - ACCEPTED (completed project)
-- Arjun applies to Role 4 (Backend Dev on Resume Builder) - PENDING
-- Ravi also applies to Role 4 (Backend Dev on Resume Builder) - PENDING
INSERT INTO applications (applicant_id, project_role_id, cover_note, status) VALUES
(2, 1,
 'I have built 3 React projects and I am confident I can deliver the frontend for this platform within the timeline.',
 'PENDING'),
(4, 2,
 'I designed the UI for two college fest websites using Figma and would love to contribute to this project.',
 'ACCEPTED'),
(5, 3,
 'I have built two Flutter apps and I am comfortable with REST API integration and state management.',
 'ACCEPTED'),
(3, 4,
 'Strong Java background with Spring Boot experience. I have done a similar CLI project before.',
 'PENDING'),
(1, 4,
 'I can contribute to the backend logic and PDF generation. I have worked with file I/O and external libraries in Java.',
 'PENDING');

-- Team Members
-- Divya accepted as UI Designer on Project 1 (Lost & Found)
-- Kiran accepted as Flutter Dev on Project 2 (Attendance App - completed)
-- Creator (Mohan, id=1) is implicitly the lead on Project 1
-- Creator (Arjun, id=3) is implicitly the lead on Project 2
INSERT INTO team_members (project_id, user_id, project_role_id, joined_at) VALUES
(1, 4, 2, '2024-03-05 14:00:00'),
(2, 5, 3, '2024-02-10 10:00:00');

-- Notifications
INSERT INTO notifications (user_id, type, message, is_read, created_at) VALUES
(1, 'NEW_APPLICATION',    'Sneha Reddy has applied for the Frontend Developer role on your project Campus Lost & Found Web App.',            FALSE, '2024-03-06 09:00:00'),
(1, 'NEW_APPLICATION',    'Divya Sharma has applied for the UI/UX Designer role on your project Campus Lost & Found Web App.',              TRUE,  '2024-03-05 11:00:00'),
(4, 'APPLICATION_ACCEPTED','Congratulations! Your application for UI/UX Designer on Campus Lost & Found Web App has been accepted.',         TRUE,  '2024-03-05 14:00:00'),
(2, 'APPLICATION_PENDING', 'Your application for Frontend Developer on Campus Lost & Found Web App has been received and is under review.',  TRUE,  '2024-03-06 09:00:00'),
(3, 'NEW_APPLICATION',    'Arjun Patel has applied for the Backend Developer role on your project Open Source Resume Builder CLI Tool.',     FALSE, '2024-03-07 10:00:00'),
(3, 'NEW_APPLICATION',    'Mohan Raju has applied for the Backend Developer role on your project Open Source Resume Builder CLI Tool.',      FALSE, '2024-03-08 08:00:00'),
(5, 'APPLICATION_ACCEPTED','Congratulations! Your application for Flutter Developer on Student Attendance Tracker has been accepted.',       TRUE,  '2024-02-10 10:00:00'),
(3, 'PROJECT_COMPLETED',   'Your project Student Attendance Tracker Mobile App has been marked as Completed. Great work!',                  TRUE,  '2024-03-01 12:00:00');

-- Additional Seeded Projects
INSERT INTO projects (creator_id, category_id, title, description, outcome_url, status) VALUES
(2, 3, 'Health Prediction AI', 'A machine learning model to predict common illnesses based on symptom input. Requires data scientists and backend engineers.', NULL, 'OPEN'),
(3, 7, 'DeFi Staking Dashboard', 'A decentralized finance app for staking tokens and viewing yields. Looking for smart contract and React developers.', NULL, 'OPEN'),
(1, 5, 'University Portal Redesign', 'A complete UI/UX overhaul of the university student portal. Needs Figma designers and frontend developers.', NULL, 'OPEN'),
(2, 2, 'Multiplayer Mobile Trivia', 'A real-time multiplayer trivia game built with Node.js. Need Android devs and UI designers.', NULL, 'OPEN');

INSERT INTO project_roles (project_id, role_name, description, total_slots, filled_slots, status) VALUES
(4, 'Data Scientist', 'Build the ML model using Python and Scikit-learn/TensorFlow.', 2, 0, 'OPEN'),
(4, 'Backend Engineer', 'Develop the REST API to serve the ML model predictions.', 1, 0, 'OPEN'),
(5, 'Smart Contract Dev', 'Write and audit Solidity smart contracts for the staking logic.', 1, 0, 'OPEN'),
(5, 'React Developer', 'Build the Web3 integration dashboard using React and Ethers.js.', 1, 0, 'OPEN'),
(6, 'UI/UX Designer', 'Create user flows and high-fidelity prototypes in Figma.', 2, 0, 'OPEN'),
(7, 'Android Developer', 'Develop the core app in Kotlin.', 1, 0, 'OPEN'),
(7, 'UI Designer', 'Create character sprites and UI assets for the game.', 1, 0, 'OPEN');

INSERT INTO project_role_skills (project_role_id, skill_id) VALUES
(5, 24), -- Python
(6, 12), -- Node.js
(6, 8),  -- MySQL
(7, 24), -- Python placeholder
(8, 1),  -- ReactJS
(9, 14), -- Figma
(10, 21),-- Kotlin
(11, 15);-- UI/UX Design


-- ============================================================
-- VERIFY DATA
-- ============================================================
SELECT * FROM users;
SELECT * FROM student_profiles;
SELECT * FROM skills;
SELECT * FROM student_skills;
SELECT * FROM categories;
SELECT * FROM projects;
SELECT * FROM project_roles;
SELECT * FROM project_role_skills;
SELECT * FROM applications;
SELECT * FROM team_members;
SELECT * FROM notifications;
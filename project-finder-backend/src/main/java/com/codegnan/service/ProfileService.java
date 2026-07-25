package com.codegnan.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.codegnan.dto.request.ProfileSetupRequestDto;
import com.codegnan.dto.response.UserResponseDto;
import com.codegnan.entity.Skill;
import com.codegnan.entity.StudentProfile;
import com.codegnan.entity.StudentSkill;
import com.codegnan.entity.User;
import com.codegnan.repository.SkillRepository;
import com.codegnan.repository.StudentProfileRepository;
import com.codegnan.repository.StudentSkillRepository;
import com.codegnan.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final SkillRepository skillRepository;

    public UserResponseDto getUserInfo(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return mapToUserResponse(user);
    }

    @Transactional
    public UserResponseDto setupProfile(Long userId, ProfileSetupRequestDto request) {
        User user = userRepository.findById(userId).orElseThrow();

        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElse(new StudentProfile());

        profile.setUser(user);
        profile.setBio(request.getBio());
        profile.setCollege(request.getCollegeName());
        profile.setGithubUrl(request.getGithubUrl());
        profile.setLinkedinUrl(request.getLinkedinUrl());

        if (request.getYearOfStudy() != null && !request.getYearOfStudy().isEmpty()) {
            profile.setYearOfStudy(parseYear(request.getYearOfStudy()));
        }

        profile = studentProfileRepository.save(profile);

        // Clear existing skills and re-add (flush ensures DELETEs execute before INSERTs)
        List<StudentSkill> existingSkills = studentSkillRepository.findByStudentProfileId(profile.getId());
        studentSkillRepository.deleteAll(existingSkills);
        studentSkillRepository.flush();

        if (request.getSkillIds() != null) {
            for (Long skillId : request.getSkillIds()) {
                Skill skill = skillRepository.findById(skillId).orElse(null);
                if (skill != null) {
                    StudentSkill ss = new StudentSkill();
                    ss.setStudentProfile(profile);
                    ss.setSkill(skill);
                    studentSkillRepository.save(ss);
                }
            }
        }

        return mapToUserResponse(user);
    }

    private UserResponseDto mapToUserResponse(User user) {
        UserResponseDto dto = new UserResponseDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole().name());
        dto.setStatus(user.getStatus().name());

        studentProfileRepository.findByUserId(user.getId()).ifPresentOrElse(profile -> {
            dto.setProfileComplete(true);
            dto.setCollege(profile.getCollege());
            String yearStr = null;
            if (profile.getYearOfStudy() != null) {
                yearStr = switch(profile.getYearOfStudy()) {
                    case FIRST -> "1st Year";
                    case SECOND -> "2nd Year";
                    case THIRD -> "3rd Year";
                    case FOURTH -> "4th Year";
                    case Alumni -> "Alumni";
                };
            }
            dto.setYearOfStudy(yearStr);
            dto.setBio(profile.getBio());
            dto.setGithubUrl(profile.getGithubUrl());
            dto.setLinkedinUrl(profile.getLinkedinUrl());

            List<String> skills = studentSkillRepository.findByStudentProfileId(profile.getId())
                    .stream()
                    .map(ss -> ss.getSkill().getName())
                    .toList();
            dto.setSkills(skills);
        }, () -> {
            dto.setProfileComplete(false);
            dto.setSkills(List.of());
        });

        return dto;
    }

    private StudentProfile.YearOfStudy parseYear(String year) {
        return switch (year) {
            case "1st", "1st Year", "FIRST" -> StudentProfile.YearOfStudy.FIRST;
            case "2nd", "2nd Year", "SECOND" -> StudentProfile.YearOfStudy.SECOND;
            case "3rd", "3rd Year", "THIRD" -> StudentProfile.YearOfStudy.THIRD;
            case "4th", "4th Year", "FOURTH" -> StudentProfile.YearOfStudy.FOURTH;
            case "Alumni" -> StudentProfile.YearOfStudy.Alumni;
            default -> null;
        };
    }
}

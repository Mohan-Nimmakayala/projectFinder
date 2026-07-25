package com.codegnan.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Convert;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "student_profiles")
public class StudentProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; 

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user; 

    @Column(columnDefinition = "TEXT")
    private String bio; 

    @Column(length = 200)
    private String college; 

    @Convert(converter = YearOfStudyConverter.class)
    @Column(name = "year_of_study")
    private YearOfStudy yearOfStudy; 

    @Column(name = "github_url", length = 300)
    private String githubUrl;

    @Column(name = "linkedin_url", length = 300)
    private String linkedinUrl; 

    public enum YearOfStudy {
        @JsonProperty("1st") FIRST, 
        @JsonProperty("2nd") SECOND, 
        @JsonProperty("3rd") THIRD, 
        @JsonProperty("4th") FOURTH, 
        Alumni
    } 
}

@jakarta.persistence.Converter(autoApply = true)
class YearOfStudyConverter implements jakarta.persistence.AttributeConverter<StudentProfile.YearOfStudy, String> {
    @Override
    public String convertToDatabaseColumn(StudentProfile.YearOfStudy attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case FIRST -> "1st";
            case SECOND -> "2nd";
            case THIRD -> "3rd";
            case FOURTH -> "4th";
            case Alumni -> "Alumni";
        };
    }
    @Override
    public StudentProfile.YearOfStudy convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "1st" -> StudentProfile.YearOfStudy.FIRST;
            case "2nd" -> StudentProfile.YearOfStudy.SECOND;
            case "3rd" -> StudentProfile.YearOfStudy.THIRD;
            case "4th" -> StudentProfile.YearOfStudy.FOURTH;
            case "Alumni" -> StudentProfile.YearOfStudy.Alumni;
            default -> null;
        };
    }
}
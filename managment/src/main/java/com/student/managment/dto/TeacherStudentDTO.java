package com.student.managment.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TeacherStudentDTO {

    private Long studentId;
    private String studentName;
    private String email;

    private Long courseId;
    private String courseName;

    private Long batchId;
    private String batchName;

    private Integer studentRating;   // student ne kitna diya
    private String review;           // student review
    private Double batchAverageRating; // batch ka avg rating

    private Integer attendance;
}
package com.student.managment.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MyCourseDTO {

    private Long courseId;
    private String courseName;
    private Double price;
    private String imageUrl;

    private Long batchId;
    private String batchName;
    private Double averageRating;

    private boolean alreadyRated;
}
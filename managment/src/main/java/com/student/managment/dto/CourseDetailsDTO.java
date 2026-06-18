package com.student.managment.dto;

import java.util.List;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseDetailsDTO {

    private Long courseId;
    private String courseName;
    private String description;
    private String imageUrl;
    private Double price;

    private Integer totalLectures;
    private Integer totalDuration;

    private List<LectureDTO> lectures;
}
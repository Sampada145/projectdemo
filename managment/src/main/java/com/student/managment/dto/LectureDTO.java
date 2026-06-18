package com.student.managment.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LectureDTO {

    private Long lectureId;
    private String title;
    private String description;
    private String videoUrl;
    private Integer duration;
    private Integer lectureOrder;
    private Boolean completed;
    private String lectureType;
}
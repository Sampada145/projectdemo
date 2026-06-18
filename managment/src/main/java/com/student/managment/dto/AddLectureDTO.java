package com.student.managment.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddLectureDTO {

    private String title;
    private String description;
    private String videoUrl;
    private Integer duration;
    private Integer lectureOrder;
    private String lectureType;
}
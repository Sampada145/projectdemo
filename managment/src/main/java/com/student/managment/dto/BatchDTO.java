package com.student.managment.dto;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BatchDTO {

    private Long batchId;
    private String batchName;
    private LocalDate startDate;
    private LocalDate endDate;
    private Integer durationInMonths;
    private Double averageRating;
    private Long courseId;
}
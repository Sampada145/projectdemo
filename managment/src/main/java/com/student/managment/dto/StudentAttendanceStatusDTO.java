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
public class StudentAttendanceStatusDTO {
    private Long studentId;
    private String status; // e.g., PRESENT, ABSENT, EXCUSED
}

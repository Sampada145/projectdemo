package com.student.managment.dto;

import java.time.LocalDate;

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
public class AttendanceResponseDTO {
    private Long attendanceId;
    private Long studentId;
    private String studentName;
    private String email;
    private Long batchId;
    private String batchName;
    private LocalDate date;
    private String status;
}

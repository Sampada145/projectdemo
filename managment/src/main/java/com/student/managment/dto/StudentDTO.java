package com.student.managment.dto;

import lombok.Data;

@Data
public class StudentDTO {

    private Long studentId;   
    private String name;
    private String email;
    private Double attendance;

    private Long userId;
}
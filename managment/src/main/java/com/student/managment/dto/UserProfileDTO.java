package com.student.managment.dto;

import lombok.Data;

@Data
public class UserProfileDTO {

    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String imageUrl;

    // 🔥 ADD THIS
    private Double attendance;
}
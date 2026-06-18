package com.student.managment.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PurchaseDTO {

    private Long purchaseId;

    @NotNull
    private Long userId;

    @Email
    @NotBlank
    private String userEmail;

    @NotNull
    private Long courseId;

    @NotBlank
    private String courseName;
}
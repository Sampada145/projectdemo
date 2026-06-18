package com.student.managment.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateProfileDTO {

    @NotBlank
    private String firstName;

    @NotBlank
    private String lastName;
}
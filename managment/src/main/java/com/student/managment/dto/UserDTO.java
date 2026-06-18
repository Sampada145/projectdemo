package com.student.managment.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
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
public class UserDTO {

    private Long userId;

    @NotBlank(message = "First name required")
    private String firstName;

    @NotBlank(message = "Last name required")
    private String lastName;

    @Email(message = "Invalid email")
    @NotBlank(message = "Email required")
    private String email;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY) // 🔥 FIX
    @NotBlank(message = "Password required")
    @Size(min = 6, message = "Min 6 characters")
    private String password;

    private String role;
    private Boolean active;
    private String imageUrl;
}
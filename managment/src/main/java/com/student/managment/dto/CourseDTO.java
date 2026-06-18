//package com.student.managment.dto;
//
//import jakarta.validation.constraints.*;
//import lombok.*;
//
//@Data
//@NoArgsConstructor
//@AllArgsConstructor
//@Builder
//public class CourseDTO {
//	
//	@NotNull(message = "Teacher is required")
//	private Long teacherId;
//
//    private Long courseId;
//
//    private String teacherName;
//    
//    @NotBlank(message = "Course name is required")
//    private String courseName;
//
//    @Positive(message = "Price must be greater than 0")
//    private Double price;
//
//    @NotBlank(message = "Description is required")
//    private String description;
//
//    @NotBlank(message = "Image URL is required")
//    private String imageUrl;
//    
//    private Double averageRating;
//}


package com.student.managment.dto;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseDTO {

    @NotNull(message = "Teacher is required")
    private Long teacherId;

    private Long courseId;

    private String teacherName;

    @NotBlank(message = "Course name is required")
    private String courseName;

    @Positive(message = "Price must be greater than 0")
    private Double price;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Image URL is required")
    private String imageUrl;

    private List<BatchDTO> batches;
}
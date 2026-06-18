//package com.student.managment.dto;
//import jakarta.validation.constraints.*;
//import lombok.Data;
//
//@Data
//public class CartDTO {
//
//    private Long cartId;
//
//    @Email(message = "Invalid email format")
//    @NotBlank(message = "Email is required")
//    private String userEmail;
//
//    @NotNull(message = "Course ID is required")
//    private Long courseId;
//
//    @NotBlank(message = "Course name is required")
//    private String courseName;
//
//    @Positive(message = "Price must be greater than 0")
//    private Double price;
//
//    @Min(value = 1, message = "Quantity must be at least 1")
//    private int quantity;
//
//    private Double totalPrice;
//
//    @NotBlank(message = "Image URL required")
//    private String imageUrl;
//}

package com.student.managment.dto;

import lombok.Data;

@Data
public class CartDTO {

    private Long cartId;
    private String userEmail;

    private Long courseId;
    private Long batchId;

    private String courseName;
    private String batchName;

    private String startDate;
    private String endDate;

    private Double price;
    private int quantity;
    private Double totalPrice;

    private String imageUrl;
}
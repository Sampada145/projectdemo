//package com.student.managment.dto;
//
//import lombok.*;
//
//@Data
//@NoArgsConstructor
//@AllArgsConstructor
//@Builder
//public class WishlistDTO {
//
//    private Long wishlistId;
//
//    private Long courseId;
//
//    private String courseName;
//
//    private String teacherName;
//
//    private Double price;
//
//    private String imageUrl;
//
//    private Double averageRating;
//}

package com.student.managment.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WishlistDTO {

    private Long wishlistId;
    private Long courseId;
    private String courseName;
    private String teacherName;
    private Double price;
    private String imageUrl;

    // now batch-wise data
    private List<BatchDTO> batches;
}
//package com.student.managment.dto;
//
//import lombok.Data;
//
//@Data
//public class RatingDTO {
//
//    private Long courseId;
//    private int rating;
//    private String review;
//}



package com.student.managment.dto;

import lombok.Data;

@Data
public class RatingDTO {

    private Long courseId;
    private Long batchId;
    private int rating;
    private String review;
}
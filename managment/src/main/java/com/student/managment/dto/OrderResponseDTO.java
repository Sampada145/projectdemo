//package com.student.managment.dto;
//
//import lombok.Data;
//
//@Data
//public class OrderResponseDTO {
//
//
//	    private Long orderId;
//	    private String userEmail;
//	    private String courseName;
//	    private String teacherName;
//	    private double amount;
//	    private String status;
//	    private String approvalStatus;
//
//}


package com.student.managment.dto;

import lombok.Data;

@Data
public class OrderResponseDTO {

    private Long orderId;
    private String userEmail;
    private String courseName;
    private String batchName;
    private String teacherName;
    private double amount;
    private String status;
    private String approvalStatus;
}
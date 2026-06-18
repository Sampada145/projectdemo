//package com.student.managment.dto;
//
//import jakarta.validation.constraints.NotBlank;
//import lombok.Data;
//
//@Data
//public class OrderConfirmDTO {
//
//    @NotBlank
//    private String name;
//
//    @NotBlank
//    private String address;
//
//    @NotBlank
//    private String phone;
//
//    @NotBlank
//    private String city;
//
//    @NotBlank
//    private String pincode;
//
//    @NotBlank
//    private String paymentMethod;
//}



package com.student.managment.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OrderConfirmDTO {

    @NotBlank
    private String name;

    @NotBlank
    private String address;

    @NotBlank
    private String phone;

    @NotBlank
    private String city;

    @NotBlank
    private String pincode;

    @NotBlank
    private String paymentMethod;
}
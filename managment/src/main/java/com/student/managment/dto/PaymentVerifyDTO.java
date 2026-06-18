package com.student.managment.dto;

import lombok.Data;

@Data
public class PaymentVerifyDTO {
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;

    private String name;
    private String address;
    private String phone;
    private String city;
    private String pincode;
    private String paymentMethod;
}
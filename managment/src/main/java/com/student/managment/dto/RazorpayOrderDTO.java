package com.student.managment.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class RazorpayOrderDTO {
    private String razorpayOrderId;
    private String currency;
    private Integer amount;
    private String key;
}
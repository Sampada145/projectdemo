package com.mediprime.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import com.mediprime.entity.Medicine;
import com.mediprime.service.IMedicineService;

@Controller
public class LowStockController {

    @Autowired
    private IMedicineService medicineService;

    @GetMapping("/lowStock")
    public String lowStock(Model model) {
        List<Medicine> low = medicineService.getAllMedicines()
                .stream()
                .filter(m -> m.getStock() != null && m.getStock() < 10)
                .collect(Collectors.toList());

        model.addAttribute("medicines", low);
        return "low_stock";
    }
}

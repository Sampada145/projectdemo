package com.mediprime.service;

import java.util.List;

import com.mediprime.entity.Medicine;

public interface IMedicineService {

	    void save(Medicine medicine);

	    List<Medicine> getAllMedicines();

	    Medicine getMedicineById(Integer id);

	    void deleteMedicine(Integer id);

	    long getMedicineCount();

	    long getLowStockCount();

	    long getExpiringMedicineCount();

		Medicine findByName(String medicineName);

		
	}


package com.mediprime.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.mediprime.entity.Medicine;
import com.mediprime.repository.IMedicineRepository;

@Service
	public class MedicineServiceImpl
	        implements IMedicineService {

	    @Autowired
	    private IMedicineRepository repo;

	    @Override
	    public void save(Medicine medicine) {
	        repo.save(medicine);
	    }

	    @Override
	    public List<Medicine> getAllMedicines() {
	        return repo.findAll();
	    }

	    @Override
	    public Medicine getMedicineById(Integer id) {
	        return repo.findById(id).orElse(null);
	    }

	    @Override
	    public void deleteMedicine(Integer id) {
	        repo.deleteById(id);
	    }

	    @Override
	    public long getMedicineCount() {
	        return repo.count();
	    }

	    @Override
	    public long getLowStockCount() {

	        return repo.findAll()
	                .stream()
	                .filter(m -> m.getStock() < 10)
	                .count();
	    }

	    @Override
	    public long getExpiringMedicineCount() {

	        LocalDate today = LocalDate.now();

	        return repo.findAll()
	                .stream()
	                .filter(m ->
	                        m.getExpiryDate()
	                         .isBefore(today.plusDays(30)))
	                .count();
	    }
	    
	    @Override
	    public Medicine findByName(String name) {
	        return repo.findByMedicineName(name);
	    }

	  
	}


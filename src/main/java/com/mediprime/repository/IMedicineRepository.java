package com.mediprime.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.mediprime.entity.Medicine;

@Repository
public interface IMedicineRepository
        extends JpaRepository<Medicine,Integer>{

	Medicine findByMedicineName(String name);


}
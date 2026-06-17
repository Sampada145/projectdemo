package com.mediprime.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.mediprime.entity.MedicineOrder;

@Repository
public interface IOrderRepository extends JpaRepository<MedicineOrder, Long> {

}
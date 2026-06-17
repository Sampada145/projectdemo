package com.mediprime.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.mediprime.entity.Prescription;

@Repository
public interface IPrescriptionRepository
        extends JpaRepository<Prescription, Integer> {
	Prescription findByAppointmentId(int appointmentId);

    List<Prescription> findAll();
    List<Prescription> findByStatus(String status);

	List<Prescription> findByAppointmentPatientId(Integer id);
}
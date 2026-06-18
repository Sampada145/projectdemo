package com.student.managment.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.student.managment.entity.Batch;
import com.student.managment.entity.Course;

public interface BatchRepository extends JpaRepository<Batch, Long> {

    List<Batch> findByCourse(Course course);
}
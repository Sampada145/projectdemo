package com.student.managment.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.student.managment.entity.Batch;
import com.student.managment.entity.Course;
import com.student.managment.entity.Purchase;
import com.student.managment.entity.User;

public interface PurchaseRepository extends JpaRepository<Purchase, Long> {

    boolean existsByUserAndCourseAndBatch(User user, Course course, Batch batch);

    boolean existsByUserAndBatch(User user, Batch batch);

    List<Purchase> findByUser(User user);

    List<Purchase> findByBatch(Batch batch);

    int countByUser(User user);
    
    

    @Transactional
    @Modifying
    @Query("DELETE FROM Purchase p WHERE p.course = :course")
    void deleteByCourse(@Param("course") Course course);

    @Transactional
    @Modifying
    @Query("DELETE FROM Purchase p WHERE p.batch = :batch")
    void deleteByBatch(@Param("batch") Batch batch);
}
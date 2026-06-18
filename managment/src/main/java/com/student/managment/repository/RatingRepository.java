package com.student.managment.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.student.managment.entity.Batch;
import com.student.managment.entity.Course;
import com.student.managment.entity.Rating;
import com.student.managment.entity.User;

public interface RatingRepository extends JpaRepository<Rating, Long> {

    boolean existsByUserAndCourseAndBatch(User user, Course course, Batch batch);

    List<Rating> findByUserAndBatchOrderByIdDesc(User user, Batch batch);
    
    List<Rating> findByBatch(Batch batch);

    @Transactional
    @Modifying
    @Query("DELETE FROM Rating r WHERE r.batch = :batch")
    void deleteByBatch(@Param("batch") Batch batch);

    @Transactional
    @Modifying
    @Query("DELETE FROM Rating r WHERE r.course = :course")
    void deleteByCourse(@Param("course") Course course);
}
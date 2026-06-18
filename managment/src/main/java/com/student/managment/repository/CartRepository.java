
package com.student.managment.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import com.student.managment.entity.Cart;
import com.student.managment.entity.Course;
import com.student.managment.entity.Batch;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CartRepository extends JpaRepository<Cart, Long> {

    List<Cart> findByUserEmail(String email);

    Optional<Cart> findByUserEmailAndCourse_CourseIdAndBatch_BatchId(
            String email, Long courseId, Long batchId);

    @Transactional
    void deleteByUserEmail(String email);

    @Transactional
    @Modifying
    @Query("DELETE FROM Cart c WHERE c.course = :course")
    void deleteByCourse(@Param("course") Course course);

    @Transactional
    @Modifying
    @Query("DELETE FROM Cart c WHERE c.batch = :batch")
    void deleteByBatch(@Param("batch") Batch batch);
}
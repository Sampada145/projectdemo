package com.student.managment.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.student.managment.entity.Course;
import com.student.managment.entity.User;
import com.student.managment.entity.Wishlist;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    List<Wishlist> findByStudent(User student);

    Optional<Wishlist> findByStudentAndCourse(User student, Course course);

    @Transactional
    @Modifying
    @Query("DELETE FROM Wishlist w WHERE w.course = :course")
    void deleteByCourse(@Param("course") Course course);
}
package com.student.managment.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.student.managment.entity.Course;
import com.student.managment.entity.User;

public interface CourseRepository extends JpaRepository<Course, Long> {

    // ✅ SEARCH BY NAME OR DESCRIPTION
    @Query("SELECT c FROM Course c WHERE " +
           "LOWER(c.courseName) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(c.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Course> searchCourses(@Param("keyword") String keyword);
    
    List<Course> findByTeacher(User teacher);
}







package com.student.managment.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.student.managment.entity.Batch;
import com.student.managment.entity.Lecture;
import com.student.managment.entity.LectureProgress;
import com.student.managment.entity.User;

@Repository
public interface LectureProgressRepository extends JpaRepository<LectureProgress, Long> {

    Optional<LectureProgress> findByUserAndLecture(User user, Lecture lecture);

    @Query("SELECT lp FROM LectureProgress lp WHERE lp.user = :user AND lp.lecture.batch = :batch")
    List<LectureProgress> findByUserAndBatch(@Param("user") User user, @Param("batch") Batch batch);

    @Query("SELECT COUNT(lp) FROM LectureProgress lp WHERE lp.user = :user AND lp.lecture.batch = :batch AND lp.completed = true")
    long countCompletedByUserAndBatch(@Param("user") User user, @Param("batch") Batch batch);

    @org.springframework.transaction.annotation.Transactional
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM LectureProgress lp WHERE lp.lecture = :lecture")
    void deleteByLecture(@org.springframework.data.repository.query.Param("lecture") Lecture lecture);

    @org.springframework.transaction.annotation.Transactional
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM LectureProgress lp WHERE lp.lecture.batch = :batch")
    void deleteByBatch(@org.springframework.data.repository.query.Param("batch") Batch batch);
}

package com.student.managment.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.student.managment.entity.Attendance;
import com.student.managment.entity.Batch;
import com.student.managment.entity.User;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByBatch(Batch batch);

    List<Attendance> findByStudent(User student);

    List<Attendance> findByStudentAndBatch(User student, Batch batch);

    Optional<Attendance> findByStudentAndBatchAndDate(User student, Batch batch, LocalDate date);

    List<Attendance> findByBatchAndDate(Batch batch, LocalDate date);

    @org.springframework.transaction.annotation.Transactional
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM Attendance a WHERE a.batch = :batch")
    void deleteByBatch(@org.springframework.data.repository.query.Param("batch") Batch batch);
}

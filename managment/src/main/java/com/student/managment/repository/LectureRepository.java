package com.student.managment.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.student.managment.entity.Batch;
import com.student.managment.entity.Lecture;

public interface LectureRepository extends JpaRepository<Lecture, Long> {

    List<Lecture> findByBatch_BatchIdOrderByLectureOrderAsc(Long batchId);

    @Transactional
    @Modifying
    @Query("DELETE FROM Lecture l WHERE l.batch = :batch")
    void deleteByBatch(@Param("batch") Batch batch);
    
    List<Lecture> findByBatchBatchIdOrderByLectureOrderAsc(Long batchId);
}
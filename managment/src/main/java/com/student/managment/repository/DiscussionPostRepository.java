package com.student.managment.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.student.managment.entity.DiscussionPost;

@Repository
public interface DiscussionPostRepository extends JpaRepository<DiscussionPost, Long> {
    List<DiscussionPost> findByBatchBatchIdOrderByCreatedAtDesc(Long batchId);
}

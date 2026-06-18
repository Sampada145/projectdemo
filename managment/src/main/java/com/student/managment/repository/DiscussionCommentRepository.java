package com.student.managment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.student.managment.entity.DiscussionComment;

@Repository
public interface DiscussionCommentRepository extends JpaRepository<DiscussionComment, Long> {
}

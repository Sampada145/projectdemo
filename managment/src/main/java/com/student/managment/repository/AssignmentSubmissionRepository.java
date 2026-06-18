package com.student.managment.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.student.managment.entity.AssignmentSubmission;
import com.student.managment.entity.User;
import com.student.managment.entity.Assignment;

@Repository
public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {
    List<AssignmentSubmission> findByStudentUserId(Long studentId);
    Optional<AssignmentSubmission> findByStudentAndAssignment(User student, Assignment assignment);
    List<AssignmentSubmission> findByAssignmentAssignmentId(Long assignmentId);
}

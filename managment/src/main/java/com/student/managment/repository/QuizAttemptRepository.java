package com.student.managment.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.student.managment.entity.QuizAttempt;
import com.student.managment.entity.User;
import com.student.managment.entity.Quiz;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByStudentUserId(Long studentId);
    Optional<QuizAttempt> findByStudentAndQuiz(User student, Quiz quiz);
}

package com.student.managment.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.student.managment.entity.Quiz;
import com.student.managment.entity.QuizAttempt;
import com.student.managment.service.QuizService;

@RestController
@RequestMapping("/api/quizzes")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class QuizController {

    @Autowired
    private QuizService quizService;

    @PostMapping("/batch/{batchId}/lecture/{lectureId}")
    public ResponseEntity<Quiz> createQuiz(@PathVariable Long batchId,
                                           @PathVariable Long lectureId,
                                           @RequestBody Quiz quiz) {
        return ResponseEntity.ok(quizService.createQuiz(batchId, lectureId, quiz));
    }

    @GetMapping("/lecture/{lectureId}")
    public ResponseEntity<Quiz> getQuizByLecture(@PathVariable Long lectureId) {
        return ResponseEntity.ok(quizService.getQuizByLecture(lectureId));
    }

    @GetMapping("/batch/{batchId}")
    public ResponseEntity<List<Quiz>> getQuizzesByBatch(@PathVariable Long batchId) {
        return ResponseEntity.ok(quizService.getQuizzesByBatch(batchId));
    }

    @PostMapping("/{quizId}/submit")
    public ResponseEntity<QuizAttempt> submitQuiz(@PathVariable Long quizId,
                                                  @RequestBody List<QuizService.QuizAnswerSubmit> answers,
                                                  Authentication auth) {
        return ResponseEntity.ok(quizService.submitQuiz(quizId, auth.getName(), answers));
    }

    @GetMapping("/{quizId}/attempt")
    public ResponseEntity<QuizAttempt> getQuizAttempt(@PathVariable Long quizId,
                                                      Authentication auth) {
        return ResponseEntity.ok(quizService.getQuizAttempt(quizId, auth.getName()));
    }
}

package com.student.managment.service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.student.managment.entity.Batch;
import com.student.managment.entity.Lecture;
import com.student.managment.entity.Quiz;
import com.student.managment.entity.QuizAttempt;
import com.student.managment.entity.QuizQuestion;
import com.student.managment.entity.User;
import com.student.managment.repository.BatchRepository;
import com.student.managment.repository.LectureRepository;
import com.student.managment.repository.QuizAttemptRepository;
import com.student.managment.repository.QuizRepository;
import com.student.managment.repository.UserRepository;

@Service
public class QuizService {

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private LectureRepository lectureRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private com.student.managment.repository.PurchaseRepository purchaseRepository;

    @Transactional
    public Quiz createQuiz(Long batchId, Long lectureId, Quiz quizDetails) {
        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));
        Lecture lecture = lectureRepository.findById(lectureId)
                .orElseThrow(() -> new RuntimeException("Lecture not found"));

        quizRepository.findByLectureLectureId(lectureId).ifPresent(existing -> {
            quizRepository.delete(existing);
        });

        quizDetails.setBatch(batch);
        quizDetails.setLecture(lecture);

        if (quizDetails.getQuestions() != null) {
            for (QuizQuestion q : quizDetails.getQuestions()) {
                q.setQuiz(quizDetails);
            }
        }

        Quiz saved = quizRepository.save(quizDetails);

        // Notify students enrolled in this batch
        purchaseRepository.findByBatch(batch).forEach(p -> {
            notificationService.sendNotification(p.getUser().getEmail(), 
                "New Quiz available: '" + saved.getTitle() + "' in course " + batch.getCourse().getCourseName());
        });

        return saved;
    }

    @Transactional(readOnly = true)
    public Quiz getQuizByLecture(Long lectureId) {
        return quizRepository.findByLectureLectureId(lectureId).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<Quiz> getQuizzesByBatch(Long batchId) {
        return quizRepository.findByBatchBatchId(batchId);
    }

    @Transactional
    public QuizAttempt submitQuiz(Long quizId, String email, List<QuizAnswerSubmit> answers) {
        User student = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        int correctCount = 0;
        List<QuizQuestion> questions = quiz.getQuestions();
        for (QuizQuestion question : questions) {
            String submittedAnswer = answers.stream()
                    .filter(a -> question.getQuestionId().equals(a.getQuestionId()))
                    .map(QuizAnswerSubmit::getSelectedOption)
                    .findFirst()
                    .orElse("");

            if (question.getCorrectOption() != null && question.getCorrectOption().trim().equalsIgnoreCase(submittedAnswer.trim())) {
                correctCount++;
            }
        }

        int totalQuestions = questions.size();
        boolean passed = totalQuestions > 0 && ((double) correctCount / totalQuestions) >= 0.5;

        QuizAttempt attempt = quizAttemptRepository.findByStudentAndQuiz(student, quiz)
                .orElse(new QuizAttempt());

        attempt.setStudent(student);
        attempt.setQuiz(quiz);
        attempt.setScore(correctCount);
        attempt.setTotalQuestions(totalQuestions);
        attempt.setPassed(passed);
        attempt.setAttemptedAt(LocalDateTime.now());

        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);

        // Notify student about quiz attempt score
        notificationService.sendNotification(email, 
            "You completed quiz '" + quiz.getTitle() + "' with a score of " + correctCount + "/" + totalQuestions + " (" + (passed ? "PASSED" : "FAILED") + ")");

        return savedAttempt;
    }

    @Transactional(readOnly = true)
    public QuizAttempt getQuizAttempt(Long quizId, String email) {
        User student = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
        return quizAttemptRepository.findByStudentAndQuiz(student, quiz).orElse(null);
    }

    public static class QuizAnswerSubmit {
        private Long questionId;
        private String selectedOption;

        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }
        public String getSelectedOption() { return selectedOption; }
        public void setSelectedOption(String selectedOption) { this.selectedOption = selectedOption; }
    }
}

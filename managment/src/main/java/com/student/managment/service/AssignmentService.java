package com.student.managment.service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.student.managment.entity.Assignment;
import com.student.managment.entity.AssignmentSubmission;
import com.student.managment.entity.Batch;
import com.student.managment.entity.Lecture;
import com.student.managment.entity.User;
import com.student.managment.repository.AssignmentRepository;
import com.student.managment.repository.AssignmentSubmissionRepository;
import com.student.managment.repository.BatchRepository;
import com.student.managment.repository.LectureRepository;
import com.student.managment.repository.PurchaseRepository;
import com.student.managment.repository.UserRepository;

@Service
public class AssignmentService {

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private AssignmentSubmissionRepository assignmentSubmissionRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private LectureRepository lectureRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Transactional
    public Assignment createAssignment(Long batchId, Long lectureId, Assignment assignmentDetails) {
        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));
        Lecture lecture = lectureRepository.findById(lectureId)
                .orElseThrow(() -> new RuntimeException("Lecture not found"));

        assignmentRepository.findByLectureLectureId(lectureId).ifPresent(existing -> {
            assignmentRepository.delete(existing);
        });

        assignmentDetails.setBatch(batch);
        assignmentDetails.setLecture(lecture);

        Assignment saved = assignmentRepository.save(assignmentDetails);

        purchaseRepository.findByBatch(batch).forEach(p -> {
            notificationService.sendNotification(p.getUser().getEmail(), 
                "New Assignment released: '" + saved.getTitle() + "' in course " + batch.getCourse().getCourseName());
        });

        return saved;
    }

    @Transactional(readOnly = true)
    public Assignment getAssignmentByLecture(Long lectureId) {
        return assignmentRepository.findByLectureLectureId(lectureId).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<Assignment> getAssignmentsByBatch(Long batchId) {
        return assignmentRepository.findByBatchBatchId(batchId);
    }

    @Transactional
    public AssignmentSubmission submitAssignment(Long assignmentId, String email, AssignmentSubmission submissionDetails) {
        User student = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        AssignmentSubmission submission = assignmentSubmissionRepository.findByStudentAndAssignment(student, assignment)
                .orElse(new AssignmentSubmission());

        submission.setStudent(student);
        submission.setAssignment(assignment);
        submission.setSubmissionText(submissionDetails.getSubmissionText());
        submission.setFileUrl(submissionDetails.getFileUrl());
        submission.setSubmittedAt(LocalDateTime.now());
        submission.setGrade(null);
        submission.setFeedback(null);

        AssignmentSubmission saved = assignmentSubmissionRepository.save(submission);

        User teacher = assignment.getBatch().getCourse().getTeacher();
        if (teacher != null) {
            notificationService.sendNotification(teacher.getEmail(), 
                "Student " + student.getFirstName() + " " + student.getLastName() + " submitted assignment '" + assignment.getTitle() + "'");
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public AssignmentSubmission getStudentSubmission(Long assignmentId, String email) {
        User student = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        return assignmentSubmissionRepository.findByStudentAndAssignment(student, assignment).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<AssignmentSubmission> getSubmissionsForAssignment(Long assignmentId) {
        return assignmentSubmissionRepository.findByAssignmentAssignmentId(assignmentId);
    }

    @Transactional
    public AssignmentSubmission gradeSubmission(Long submissionId, String grade, String feedback) {
        AssignmentSubmission submission = assignmentSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        submission.setGrade(grade);
        submission.setFeedback(feedback);

        AssignmentSubmission saved = assignmentSubmissionRepository.save(submission);

        notificationService.sendNotification(submission.getStudent().getEmail(), 
            "Your assignment '" + submission.getAssignment().getTitle() + "' has been graded: " + grade);

        return saved;
    }
}

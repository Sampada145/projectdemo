package com.student.managment.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.student.managment.entity.Assignment;
import com.student.managment.entity.AssignmentSubmission;
import com.student.managment.service.AssignmentService;

@RestController
@RequestMapping("/api/assignments")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class AssignmentController {

    @Autowired
    private AssignmentService assignmentService;

    @PostMapping("/batch/{batchId}/lecture/{lectureId}")
    public ResponseEntity<Assignment> createAssignment(@PathVariable Long batchId,
                                                       @PathVariable Long lectureId,
                                                       @RequestBody Assignment assignment) {
        return ResponseEntity.ok(assignmentService.createAssignment(batchId, lectureId, assignment));
    }

    @GetMapping("/lecture/{lectureId}")
    public ResponseEntity<Assignment> getAssignmentByLecture(@PathVariable Long lectureId) {
        return ResponseEntity.ok(assignmentService.getAssignmentByLecture(lectureId));
    }

    @GetMapping("/batch/{batchId}")
    public ResponseEntity<List<Assignment>> getAssignmentsByBatch(@PathVariable Long batchId) {
        return ResponseEntity.ok(assignmentService.getAssignmentsByBatch(batchId));
    }

    @PostMapping("/{assignmentId}/submit")
    public ResponseEntity<AssignmentSubmission> submitAssignment(@PathVariable Long assignmentId,
                                                                 @RequestBody AssignmentSubmission submission,
                                                                 Authentication auth) {
        return ResponseEntity.ok(assignmentService.submitAssignment(assignmentId, auth.getName(), submission));
    }

    @GetMapping("/{assignmentId}/submission")
    public ResponseEntity<AssignmentSubmission> getStudentSubmission(@PathVariable Long assignmentId,
                                                                     Authentication auth) {
        return ResponseEntity.ok(assignmentService.getStudentSubmission(assignmentId, auth.getName()));
    }

    @GetMapping("/{assignmentId}/submissions")
    public ResponseEntity<List<AssignmentSubmission>> getSubmissionsForAssignment(@PathVariable Long assignmentId) {
        return ResponseEntity.ok(assignmentService.getSubmissionsForAssignment(assignmentId));
    }

    @PutMapping("/submissions/{submissionId}/grade")
    public ResponseEntity<AssignmentSubmission> gradeSubmission(@PathVariable Long submissionId,
                                                                @RequestParam String grade,
                                                                @RequestParam(required = false) String feedback) {
        return ResponseEntity.ok(assignmentService.gradeSubmission(submissionId, grade, feedback));
    }
}

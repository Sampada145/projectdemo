package com.student.managment.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.student.managment.dto.CourseDTO;
import com.student.managment.dto.TeacherStudentDTO;
import com.student.managment.dto.AddLectureDTO;
import com.student.managment.dto.AttendanceRequestDTO;
import com.student.managment.dto.AttendanceResponseDTO;
import com.student.managment.entity.Lecture;
import com.student.managment.service.TeacherService;

@RestController
@RequestMapping("/api/teacher")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class TeacherController {

    @Autowired
    private TeacherService teacherService;

    @GetMapping("/my-courses")
    public List<CourseDTO> getMyCourses(Authentication auth) {
        return teacherService.getMyCourses(auth.getName());
    }

    @GetMapping("/dashboard-stats")
    public Map<String, Object> getDashboardStats(Authentication auth) {
        return teacherService.getDashboardStats(auth.getName());
    }
    
    @GetMapping("/my-students")
    public List<TeacherStudentDTO> getMyStudents(Authentication auth) {
        return teacherService.getMyStudents(auth.getName());
    }

    @PostMapping("/batch/{batchId}/lecture")
    public ResponseEntity<Lecture> addLecture(@PathVariable Long batchId,
                                             @RequestBody AddLectureDTO dto,
                                             Authentication auth) {
        return ResponseEntity.ok(teacherService.addLecture(batchId, dto, auth.getName()));
    }

    @PutMapping("/lecture/{lectureId}")
    public ResponseEntity<Lecture> updateLecture(@PathVariable Long lectureId,
                                                 @RequestBody AddLectureDTO dto,
                                                 Authentication auth) {
        return ResponseEntity.ok(teacherService.updateLecture(lectureId, dto, auth.getName()));
    }

    @DeleteMapping("/lecture/{lectureId}")
    public ResponseEntity<String> deleteLecture(@PathVariable Long lectureId,
                                                Authentication auth) {
        return ResponseEntity.ok(teacherService.deleteLecture(lectureId, auth.getName()));
    }

    @PostMapping("/batch/{batchId}/attendance")
    public ResponseEntity<String> logAttendance(@PathVariable Long batchId,
                                                @RequestBody AttendanceRequestDTO dto,
                                                Authentication auth) {
        return ResponseEntity.ok(teacherService.logAttendance(batchId, dto, auth.getName()));
    }

    @GetMapping("/batch/{batchId}/attendance")
    public ResponseEntity<List<AttendanceResponseDTO>> getBatchAttendance(@PathVariable Long batchId,
                                                                         Authentication auth) {
        return ResponseEntity.ok(teacherService.getBatchAttendance(batchId, auth.getName()));
    }

    @GetMapping("/batch/{batchId}/lectures")
    public ResponseEntity<List<Lecture>> getBatchLectures(@PathVariable Long batchId,
                                                         Authentication auth) {
        return ResponseEntity.ok(teacherService.getLecturesByBatch(batchId, auth.getName()));
    }
}
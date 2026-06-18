package com.student.managment.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.student.managment.dto.AddLectureDTO;
import com.student.managment.dto.AdminDTO;
import com.student.managment.dto.BatchDTO;
import com.student.managment.dto.CourseDTO;
import com.student.managment.dto.CreateTeacherDTO;
import com.student.managment.dto.OrderResponseDTO;
import com.student.managment.entity.Batch;
import com.student.managment.entity.Course;
import com.student.managment.entity.Lecture;
import com.student.managment.entity.User;
import com.student.managment.service.AdminService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class AdminController {

    @Autowired
    private AdminService adminService;

  
    @GetMapping("/courses")
    public List<CourseDTO> getAllCourses() {
        return adminService.getAllCourses();
    }
    
    // add courses
    @PostMapping("/course")
    public Course addCourse(@Valid @RequestBody CourseDTO courseDTO) {
        return adminService.addCourse(courseDTO);
    }
    
    @GetMapping("/orders")
    public List<OrderResponseDTO> getAllOrders() {
        return adminService.getAllOrders();
    }

    @GetMapping("/students")
    public List<User> getAllStudents() {
        return adminService.getAllStudents();
    }

    @PutMapping("/approve-order/{id}")
    public String approveOrder(@PathVariable Long id) {
        return adminService.approveOrder(id);
    }

    @PutMapping("/reject-order/{id}")
    public String rejectOrder(@PathVariable Long id) {
        return adminService.rejectOrder(id);
    }

    @GetMapping("/dashboard-stats")
    public Map<String, Object> getDashboardStats() {
        return adminService.getDashboardStats();
    }

   
    @PutMapping("/course/{id}")
    public Course updateCourse(@PathVariable Long id,  @Valid @RequestBody CourseDTO courseDTO) {
        return adminService.updateCourse(id, courseDTO);
    }

    @DeleteMapping("/delete-course/{id}")
    public String deleteCourse(@PathVariable Long id) {
        return adminService.deleteCourse(id);
    }

    @PutMapping("/toggle-user/{id}")
    public String toggleUser(@PathVariable Long id) {
        return adminService.toggleUser(id);
    }

    @GetMapping("/admins-dto")
    public List<AdminDTO> getAllAdminsDTO() {
        return adminService.getAllAdminsDTO();
    }

    @PostMapping("/create-teacher")
    public ResponseEntity<?> createTeacher(@RequestBody CreateTeacherDTO dto) {
        return ResponseEntity.ok(adminService.createTeacher(dto));
    }

    @GetMapping("/teachers")
    public List<User> getAllTeachers() {
        return adminService.getAllTeachers();
    }
    
    @PostMapping("/batch")
    public Batch createBatch(@Valid @RequestBody BatchDTO dto) {
        return adminService.createBatch(dto);
    }
    
  
   @PutMapping("/batch/{id}")
    public Batch updateBatch(@PathVariable Long id, @Valid @RequestBody BatchDTO dto) {
        return adminService.updateBatch(id, dto);
    }
    
    @DeleteMapping("/batch/{id}")
    public String deleteBatch(@PathVariable Long id) {
        return adminService.deleteBatch(id);
    }
    
    @PostMapping("/batch/{batchId}/lecture")
    public ResponseEntity<String> addLecture(@PathVariable Long batchId,
                                             @RequestBody AddLectureDTO dto) {
        return ResponseEntity.ok(adminService.addLecture(batchId, dto));
    }
    
    @GetMapping("/batch/{batchId}/lectures")
    public ResponseEntity<List<Lecture>> getLecturesByBatch(@PathVariable Long batchId) {
        return ResponseEntity.ok(adminService.getLecturesByBatch(batchId));
    }

    @PutMapping("/lecture/{lectureId}")
    public ResponseEntity<Lecture> updateLecture(@PathVariable Long lectureId,
                                                 @RequestBody AddLectureDTO dto) {
        return ResponseEntity.ok(adminService.updateLecture(lectureId, dto));
    }

    @DeleteMapping("/lecture/{lectureId}")
    public ResponseEntity<String> deleteLecture(@PathVariable Long lectureId) {
        return ResponseEntity.ok(adminService.deleteLecture(lectureId));
    }
}
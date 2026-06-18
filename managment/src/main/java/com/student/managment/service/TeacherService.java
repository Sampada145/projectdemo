

package com.student.managment.service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.student.managment.dto.BatchDTO;
import com.student.managment.dto.CourseDTO;
import com.student.managment.dto.TeacherStudentDTO;
import com.student.managment.dto.AddLectureDTO;
import com.student.managment.dto.AttendanceRequestDTO;
import com.student.managment.dto.AttendanceResponseDTO;
import com.student.managment.dto.StudentAttendanceStatusDTO;
import com.student.managment.entity.Batch;
import com.student.managment.entity.Course;
import com.student.managment.entity.User;
import com.student.managment.entity.Lecture;
import com.student.managment.entity.Attendance;
import com.student.managment.repository.CourseRepository;
import com.student.managment.repository.PurchaseRepository;
import com.student.managment.repository.RatingRepository;
import com.student.managment.repository.UserRepository;
import com.student.managment.repository.BatchRepository;
import com.student.managment.repository.LectureRepository;
import com.student.managment.repository.AttendanceRepository;
import com.student.managment.repository.LectureProgressRepository;

import jakarta.transaction.Transactional;

@Service
public class TeacherService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private PurchaseRepository purchaseRepository;
   
    @Autowired
    private RatingRepository ratingRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private LectureRepository lectureRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private LectureProgressRepository lectureProgressRepository;
    
    public List<CourseDTO> getMyCourses(String email) {
        User teacher = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
            throw new RuntimeException("Access denied");
        }

        return courseRepository.findByTeacher(teacher)
                .stream()
                .map(this::mapToCourseDTO)
                .toList();
    }

    public Map<String, Object> getDashboardStats(String email) {
        User teacher = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
            throw new RuntimeException("Access denied");
        }

        List<Course> courses = courseRepository.findByTeacher(teacher);

        long totalCourses = courses.size();

        long totalStudents = purchaseRepository.findAll().stream()
                .filter(p -> courses.contains(p.getCourse()))
                .count();

        double avgRating = courses.stream()
                .flatMap(course -> course.getBatches().stream())
                .mapToDouble(batch -> batch.getAverageRating() == null ? 0.0 : batch.getAverageRating())
                .average()
                .orElse(0.0);

        Map<String, Object> stats = new HashMap<>();
        stats.put("courses", totalCourses);
        stats.put("students", totalStudents);
        stats.put("rating", Math.round(avgRating * 10.0) / 10.0); // 1 decimal

        // Students per course trend for teacher's courses
        java.util.List<Map<String, Object>> courseStudents = new java.util.ArrayList<>();
        courses.forEach(c -> {
            long count = purchaseRepository.findAll().stream()
                    .filter(p -> p.getCourse().getCourseId().equals(c.getCourseId()))
                    .count();
            Map<String, Object> item = new HashMap<>();
            item.put("name", c.getCourseName());
            item.put("students", count);
            courseStudents.add(item);
        });
        stats.put("courseStudents", courseStudents);

        return stats;
    }
        
//    public List<TeacherStudentDTO> getMyStudents(String email) {
//        User teacher = userRepository.findByEmailIgnoreCase(email)
//                .orElseThrow(() -> new RuntimeException("Teacher not found"));
//
//        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
//            throw new RuntimeException("Access denied");
//        }
//
//        List<Course> teacherCourses = courseRepository.findByTeacher(teacher);
//
//        return purchaseRepository.findAll().stream()
//                .filter(p -> teacherCourses.contains(p.getCourse()))
//                .map(p -> TeacherStudentDTO.builder()
//                        .studentName(p.getUser().getFirstName() + " " + p.getUser().getLastName())
//                        .email(p.getUser().getEmail())
//                        .courseName(p.getCourse().getCourseName())
//                        .batchName(p.getBatch() != null ? p.getBatch().getBatchName() : "N/A")
//                        .attendance(0) // static for now
//                        .build())
//                .toList();
//    }
    
    public List<TeacherStudentDTO> getMyStudents(String email) {
        User teacher = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
            throw new RuntimeException("Access denied");
        }

        List<Course> teacherCourses = courseRepository.findByTeacher(teacher);

        return purchaseRepository.findAll().stream()
                .filter(p -> teacherCourses.contains(p.getCourse()))
                .map(p -> {

                    // ✅ Batch null-safe handling
                    Batch batch = p.getBatch();

                    Long batchId = null;
                    String batchName = "N/A";
                    Double batchAverageRating = 0.0;

                    if (batch != null) {
                        batchId = batch.getBatchId();
                        batchName = batch.getBatchName();
                        batchAverageRating = batch.getAverageRating() != null ? batch.getAverageRating() : 0.0;
                    }

                    // ✅ Rating null-safe handling
                    Integer studentRating = null;
                    String review = "No Review";

                    if (batch != null) {
                        var ratings = ratingRepository.findByUserAndBatchOrderByIdDesc(p.getUser(), batch);

                        if (!ratings.isEmpty()) {
                            studentRating = ratings.get(0).getRating();
                            review = ratings.get(0).getReview() != null ? ratings.get(0).getReview() : "No Review";
                        }
                    }

                    return TeacherStudentDTO.builder()
                            .studentId(p.getUser().getUserId())
                            .studentName(p.getUser().getFirstName() + " " + p.getUser().getLastName())
                            .email(p.getUser().getEmail())

                            .courseId(p.getCourse().getCourseId())
                            .courseName(p.getCourse().getCourseName())

                            // ✅ only safe variables
                            .batchId(batchId)
                            .batchName(batchName)

                            .studentRating(studentRating)
                            .review(review)
                            .batchAverageRating(batchAverageRating)

                            .attendance(0)
                            .build();
                })
                .toList();
    }
    
    private CourseDTO mapToCourseDTO(Course course) {
        return CourseDTO.builder()
                .courseId(course.getCourseId())
                .courseName(course.getCourseName())
                .description(course.getDescription())
                .price(course.getPrice())
                .imageUrl(course.getImageUrl())
                .teacherId(course.getTeacher().getUserId())
                .teacherName(course.getTeacher().getFirstName() + " " + course.getTeacher().getLastName())
                .batches(course.getBatches().stream()
                        .map(this::mapToBatchDTO)
                        .toList())
                .build();
    }

    private BatchDTO mapToBatchDTO(Batch batch) {
        return BatchDTO.builder()
                .batchId(batch.getBatchId())
                .batchName(batch.getBatchName())
                .startDate(batch.getStartDate())
                .endDate(batch.getEndDate())
                .durationInMonths(batch.getDurationInMonths())
                .averageRating(batch.getAverageRating())
                .courseId(batch.getCourse().getCourseId())
                .build();
    }

    public Lecture addLecture(Long batchId, AddLectureDTO dto, String email) {
        User teacher = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
            throw new RuntimeException("Access denied");
        }

        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        Course course = batch.getCourse();
        if (course == null || course.getTeacher() == null || !course.getTeacher().getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException("Access denied: You are not the assigned teacher for this course");
        }

        Lecture lecture = Lecture.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .videoUrl(dto.getVideoUrl())
                .duration(dto.getDuration())
                .lectureOrder(dto.getLectureOrder())
                .lectureType(dto.getLectureType() != null ? dto.getLectureType() : "RECORDED")
                .batch(batch)
                .build();

        return lectureRepository.save(lecture);
    }

    public Lecture updateLecture(Long lectureId, AddLectureDTO dto, String email) {
        User teacher = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
            throw new RuntimeException("Access denied");
        }

        Lecture lecture = lectureRepository.findById(lectureId)
                .orElseThrow(() -> new RuntimeException("Lecture not found"));

        Batch batch = lecture.getBatch();
        if (batch == null || batch.getCourse() == null || batch.getCourse().getTeacher() == null || 
                !batch.getCourse().getTeacher().getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException("Access denied: You are not the assigned teacher for this course");
        }

        lecture.setTitle(dto.getTitle());
        lecture.setDescription(dto.getDescription());
        lecture.setVideoUrl(dto.getVideoUrl());
        lecture.setDuration(dto.getDuration());
        lecture.setLectureOrder(dto.getLectureOrder());
        lecture.setLectureType(dto.getLectureType() != null ? dto.getLectureType() : "RECORDED");

        return lectureRepository.save(lecture);
    }

    @Transactional
    public String deleteLecture(Long lectureId, String email) {
        User teacher = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
            throw new RuntimeException("Access denied");
        }

        Lecture lecture = lectureRepository.findById(lectureId)
                .orElseThrow(() -> new RuntimeException("Lecture not found"));

        Batch batch = lecture.getBatch();
        if (batch == null || batch.getCourse() == null || batch.getCourse().getTeacher() == null || 
                !batch.getCourse().getTeacher().getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException("Access denied: You are not the assigned teacher for this course");
        }

        lectureProgressRepository.deleteByLecture(lecture);
        lectureRepository.delete(lecture);
        return "Lecture deleted successfully";
    }

    public String logAttendance(Long batchId, AttendanceRequestDTO dto, String email) {
        User teacher = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
            throw new RuntimeException("Access denied");
        }

        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        Course course = batch.getCourse();
        if (course == null || course.getTeacher() == null || !course.getTeacher().getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException("Access denied: You are not the assigned teacher for this course");
        }

        LocalDate date = dto.getDate() != null ? dto.getDate() : LocalDate.now();

        for (StudentAttendanceStatusDTO att : dto.getAttendances()) {
            User student = userRepository.findById(att.getStudentId())
                    .orElseThrow(() -> new RuntimeException("Student with ID " + att.getStudentId() + " not found"));

            Attendance attendance = attendanceRepository.findByStudentAndBatchAndDate(student, batch, date)
                    .orElseGet(() -> Attendance.builder()
                            .student(student)
                            .batch(batch)
                            .date(date)
                            .build());

            attendance.setStatus(att.getStatus());
            attendanceRepository.save(attendance);
        }

        return "Attendance logged successfully";
    }

    public List<AttendanceResponseDTO> getBatchAttendance(Long batchId, String email) {
        User teacher = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
            throw new RuntimeException("Access denied");
        }

        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        Course course = batch.getCourse();
        if (course == null || course.getTeacher() == null || !course.getTeacher().getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException("Access denied: You are not the assigned teacher for this course");
        }

        return attendanceRepository.findByBatch(batch).stream()
                .map(r -> AttendanceResponseDTO.builder()
                        .attendanceId(r.getAttendanceId())
                        .studentId(r.getStudent().getUserId())
                        .studentName(r.getStudent().getFirstName() + " " + r.getStudent().getLastName())
                        .email(r.getStudent().getEmail())
                        .batchId(r.getBatch().getBatchId())
                        .batchName(r.getBatch().getBatchName())
                        .date(r.getDate())
                        .status(r.getStatus())
                        .build())
                .toList();
    }

    public List<Lecture> getLecturesByBatch(Long batchId, String email) {
        User teacher = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        if (!"TEACHER".equalsIgnoreCase(teacher.getRole())) {
            throw new RuntimeException("Access denied");
        }

        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        Course course = batch.getCourse();
        if (course == null || course.getTeacher() == null || !course.getTeacher().getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException("Access denied: You are not the assigned teacher for this course");
        }

        return lectureRepository.findByBatchBatchIdOrderByLectureOrderAsc(batchId);
    }
}
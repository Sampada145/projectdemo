package com.student.managment.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.student.managment.dto.AddLectureDTO;
import com.student.managment.dto.AdminDTO;
import com.student.managment.dto.BatchDTO;
import com.student.managment.dto.CourseDTO;
import com.student.managment.dto.CreateTeacherDTO;
import com.student.managment.dto.OrderResponseDTO;
import com.student.managment.entity.Batch;
import com.student.managment.entity.Course;
import com.student.managment.entity.Lecture;
import com.student.managment.entity.Order;
import com.student.managment.entity.Purchase;
import com.student.managment.entity.User;
import com.student.managment.repository.BatchRepository;
import com.student.managment.repository.CourseRepository;
import com.student.managment.repository.LectureRepository;
import com.student.managment.repository.OrderRepository;
import com.student.managment.repository.PurchaseRepository;
import com.student.managment.repository.RatingRepository;
import com.student.managment.repository.UserRepository;
import com.student.managment.repository.AttendanceRepository;
import com.student.managment.repository.LectureProgressRepository;
import com.student.managment.repository.CartRepository;
import com.student.managment.repository.WishlistRepository;

import jakarta.transaction.Transactional;

@Service
public class AdminService {

	@Autowired
	private CourseRepository courseRepository;
	@Autowired
	private AttendanceRepository attendanceRepository;
	@Autowired
	private LectureProgressRepository lectureProgressRepository;
	@Autowired
	private PurchaseRepository purchaseRepository;
	@Autowired
	private UserRepository userRepository;
	@Autowired
	private OrderRepository orderRepository;
	@Autowired
	private BatchRepository batchRepository;
	@Autowired
	private PasswordEncoder passwordEncoder;
	@Autowired
	private RatingRepository ratingRepository;
	@Autowired
	private LectureRepository lectureRepository;
	@Autowired
	private CartRepository cartRepository;
	@Autowired
	private WishlistRepository wishlistRepository;
	@Autowired
	private NotificationService notificationService;

	@Transactional
	public List<CourseDTO> getAllCourses() {
		return courseRepository.findAll().stream().map(course -> CourseDTO.builder().courseId(course.getCourseId())
				.teacherId(course.getTeacher() != null ? course.getTeacher().getUserId() : null)
				.teacherName(course.getTeacher() != null
						? course.getTeacher().getFirstName() + " " + course.getTeacher().getLastName()
						: "N/A")
				.courseName(course.getCourseName()).price(course.getPrice()).description(course.getDescription())
				.imageUrl(course.getImageUrl())
				.batches(course.getBatches() != null ? course.getBatches().stream()
						.map(batch -> BatchDTO.builder().batchId(batch.getBatchId()).batchName(batch.getBatchName())
								.startDate(batch.getStartDate()).endDate(batch.getEndDate())
								.durationInMonths(batch.getDurationInMonths()).averageRating(batch.getAverageRating())
								.courseId(course.getCourseId()).build())
						.toList() : List.of())
				.build()).toList();
	}

	public List<OrderResponseDTO> getAllOrders() {
		return orderRepository.findAll().stream().map(order -> {
			OrderResponseDTO dto = new OrderResponseDTO();
			dto.setOrderId(order.getId());
			dto.setUserEmail(order.getUserEmail());
			dto.setCourseName(order.getCourse().getCourseName());
			dto.setBatchName(order.getBatch() != null ? order.getBatch().getBatchName() : "N/A");

			if (order.getCourse() != null && order.getCourse().getTeacher() != null) {
				dto.setTeacherName(order.getCourse().getTeacher().getFirstName() + " "
						+ order.getCourse().getTeacher().getLastName());
			} else {
				dto.setTeacherName("N/A");
			}

			dto.setAmount(order.getAmount());
			dto.setStatus(order.getStatus());
			dto.setApprovalStatus(order.getApprovalStatus());
			return dto;
		}).toList();
	}

	public List<User> getAllStudents() {
		return userRepository.findByRole("STUDENT");
	}

	@Transactional
	public String approveOrder(Long id) {
		Order order = orderRepository.findById(id).orElseThrow(() -> new RuntimeException("Order not found"));

		if (!"SUCCESS".equals(order.getStatus()) && !"COD_PENDING".equals(order.getStatus())) {
			throw new RuntimeException("Payment not completed ❌");
		}

		User user = userRepository.findByEmailIgnoreCase(order.getUserEmail())
				.orElseThrow(() -> new RuntimeException("User not found"));

		if (!purchaseRepository.existsByUserAndCourseAndBatch(user, order.getCourse(), order.getBatch())) {
			Purchase p = new Purchase();
			p.setUser(user);
			p.setCourse(order.getCourse());
			p.setBatch(order.getBatch());
			purchaseRepository.save(p);
		}

		order.setApprovalStatus("APPROVED");
		if ("COD_PENDING".equals(order.getStatus())) {
			order.setStatus("SUCCESS");
		}
		orderRepository.save(order);

		// Send notification to student
		notificationService.sendNotification(user.getEmail(), "Your order for course '" + order.getCourse().getCourseName() + "' has been approved! 🎉 Welcome to class.");

		return "APPROVED";
	}

	@Transactional
	public String rejectOrder(Long id) {
		Order order = orderRepository.findById(id).orElseThrow(() -> new RuntimeException("Order not found"));

		User user = userRepository.findByEmailIgnoreCase(order.getUserEmail())
				.orElseThrow(() -> new RuntimeException("User not found"));

		purchaseRepository.findByUser(user).forEach(p -> {
			if (p.getCourse().getCourseId().equals(order.getCourse().getCourseId())
					&& p.getBatch().getBatchId().equals(order.getBatch().getBatchId())) {
				purchaseRepository.delete(p);
			}
		});

		order.setApprovalStatus("REJECTED");
		orderRepository.save(order);

		return "REJECTED";
	}

	public Map<String, Object> getDashboardStats() {
		Map<String, Object> stats = new HashMap<>();
		stats.put("users", userRepository.count());
		stats.put("courses", courseRepository.count());
		stats.put("orders", orderRepository.count());

		// Chronological Sales Trend
		java.util.Map<String, Double> salesMap = new java.util.TreeMap<>();
		java.util.List<Order> orders = orderRepository.findAll();
		for (Order order : orders) {
			if ("SUCCESS".equalsIgnoreCase(order.getStatus()) && order.getDate() != null) {
				String key = order.getDate().getYear() + "-" + String.format("%02d", order.getDate().getMonthValue());
				salesMap.put(key, salesMap.getOrDefault(key, 0.0) + order.getAmount());
			}
		}
		java.util.List<Map<String, Object>> salesTrend = new java.util.ArrayList<>();
		salesMap.forEach((k, v) -> {
			Map<String, Object> item = new HashMap<>();
			item.put("date", k);
			item.put("sales", v);
			salesTrend.add(item);
		});
		stats.put("salesTrend", salesTrend);

		// Registration Trend
		java.util.Map<String, Long> regMap = new java.util.TreeMap<>();
		java.util.List<User> users = userRepository.findAll();
		for (User user : users) {
			java.time.LocalDateTime created = user.getCreatedAt();
			if (created == null) {
				created = java.time.LocalDateTime.now();
			}
			String key = created.getYear() + "-" + String.format("%02d", created.getMonthValue());
			regMap.put(key, regMap.getOrDefault(key, 0L) + 1L);
		}
		java.util.List<Map<String, Object>> regTrend = new java.util.ArrayList<>();
		regMap.forEach((k, v) -> {
			Map<String, Object> item = new HashMap<>();
			item.put("date", k);
			item.put("registrations", v);
			regTrend.add(item);
		});
		stats.put("registrationTrend", regTrend);

		// Course Enrollment Distribution
		java.util.List<Map<String, Object>> courseDist = new java.util.ArrayList<>();
		courseRepository.findAll().forEach(c -> {
			long count = purchaseRepository.findAll().stream()
					.filter(p -> p.getCourse().getCourseId().equals(c.getCourseId()))
					.count();
			Map<String, Object> item = new HashMap<>();
			item.put("name", c.getCourseName());
			item.put("students", count);
			courseDist.add(item);
		});
		stats.put("courseDistribution", courseDist);

		return stats;
	}

	@Transactional
	public Course addCourse(CourseDTO dto) {
		User teacher = userRepository.findById(dto.getTeacherId()).filter(u -> "TEACHER".equals(u.getRole()))
				.orElseThrow(() -> new RuntimeException("Invalid Teacher"));

		Course course = new Course();
		course.setCourseName(dto.getCourseName());
		course.setPrice(dto.getPrice());
		course.setDescription(dto.getDescription());
		course.setImageUrl(dto.getImageUrl());
		course.setTeacher(teacher);

		Course savedCourse = courseRepository.save(course);

		if (dto.getBatches() != null && !dto.getBatches().isEmpty()) {
			List<Batch> batchList = dto.getBatches().stream()
					.map(b -> Batch.builder().batchName(b.getBatchName()).startDate(b.getStartDate())
							.endDate(b.getEndDate()).durationInMonths(b.getDurationInMonths()).course(savedCourse)
							.build())
					.toList();

			batchRepository.saveAll(batchList);
			savedCourse.setBatches(batchList);
		}

		return savedCourse;
	}

	@Transactional
	public Course updateCourse(Long id, CourseDTO dto) {
		Course course = courseRepository.findById(id).orElseThrow(() -> new RuntimeException("Course not found"));

		User teacher = userRepository.findById(dto.getTeacherId())
				.orElseThrow(() -> new RuntimeException("Teacher not found"));

		course.setCourseName(dto.getCourseName());
		course.setPrice(dto.getPrice());
		course.setDescription(dto.getDescription());
		course.setImageUrl(dto.getImageUrl());
		course.setTeacher(teacher);

		return courseRepository.save(course);
	}

	@Transactional
	public String deleteCourse(Long id) {
		Course course = courseRepository.findById(id).orElseThrow(() -> new RuntimeException("Course not found"));

		// child tables delete first
		cartRepository.deleteByCourse(course); // delete cart items first
		wishlistRepository.deleteByCourse(course); // delete wishlist items first
		ratingRepository.deleteByCourse(course); // delete ratings first
		orderRepository.deleteByCourse(course); // delete orders
		purchaseRepository.deleteByCourse(course); // delete purchases

		// delete batches of this course
		List<Batch> batches = batchRepository.findByCourse(course);
		if (batches != null && !batches.isEmpty()) {
			for (Batch batch : batches) {
				attendanceRepository.deleteByBatch(batch);
				lectureProgressRepository.deleteByBatch(batch);
				lectureRepository.deleteByBatch(batch);
				purchaseRepository.deleteByBatch(batch);
				orderRepository.deleteByBatch(batch);
				ratingRepository.deleteByBatch(batch);
				cartRepository.deleteByBatch(batch);
			}
			batchRepository.deleteAll(batches);
		}

		courseRepository.delete(course);

		return "Course deleted successfully";
	}

	public String toggleUser(Long id) {
		User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));

		user.setActive(user.getActive() == null ? true : !user.getActive());
		userRepository.save(user);

		return "User status updated";
	}

	public List<AdminDTO> getAllAdminsDTO() {
		return userRepository.findAll().stream().filter(user -> "ADMIN".equals(user.getRole()))
				.map(user -> AdminDTO.builder().userId(user.getUserId()).email(user.getEmail()).role(user.getRole())
						.active(user.getActive()).build())
				.toList();
	}

	// Creat Batch
	public String createTeacher(CreateTeacherDTO dto) {
		Optional<User> existing = userRepository.findByEmailIgnoreCase(dto.getEmail());

		if (existing.isPresent()) {
			throw new RuntimeException("Email already exists ❌");
		}

		User user = new User();
		user.setFirstName(dto.getFirstName());
		user.setLastName(dto.getLastName());
		user.setEmail(dto.getEmail());
		user.setPassword(passwordEncoder.encode(dto.getPassword()));
		user.setRole("TEACHER");
		user.setActive(true);

		userRepository.save(user);

		return "Teacher created successfully";
	}

	public List<User> getAllTeachers() {
		return userRepository.findByRole("TEACHER");
	}

	public Batch createBatch(BatchDTO dto) {
		Course course = courseRepository.findById(dto.getCourseId())
				.orElseThrow(() -> new RuntimeException("Course not found"));

		Batch batch = Batch.builder().batchName(dto.getBatchName()).startDate(dto.getStartDate())
				.endDate(dto.getEndDate()).durationInMonths(dto.getDurationInMonths()).course(course).build();

		return batchRepository.save(batch);
	}

	public String addLecture(Long batchId, AddLectureDTO dto) {

		Batch batch = batchRepository.findById(batchId).orElseThrow(() -> new RuntimeException("Batch not found"));

		Lecture lecture = Lecture.builder().title(dto.getTitle()).description(dto.getDescription())
				.videoUrl(dto.getVideoUrl()).duration(dto.getDuration()).lectureOrder(dto.getLectureOrder())
				.lectureType(dto.getLectureType() != null ? dto.getLectureType() : "RECORDED")
				.batch(batch).build();

		lectureRepository.save(lecture);

		return "Lecture added successfully ✅";
	}

	public Batch updateBatch(Long id, BatchDTO dto) {
		Batch batch = batchRepository.findById(id).orElseThrow(() -> new RuntimeException("Batch not found"));

		batch.setBatchName(dto.getBatchName());
		batch.setStartDate(dto.getStartDate());
		batch.setEndDate(dto.getEndDate());
		batch.setDurationInMonths(dto.getDurationInMonths());

		return batchRepository.save(batch);
	}

	@Transactional
	public String deleteBatch(Long id) {
		Batch batch = batchRepository.findById(id).orElseThrow(() -> new RuntimeException("Batch not found"));

		// pehle batch ke attendance aur progress delete karo
		attendanceRepository.deleteByBatch(batch);
		lectureProgressRepository.deleteByBatch(batch);

		// pehle batch ke lectures delete karo
		lectureRepository.deleteByBatch(batch);

		// phir purchases delete karo
		purchaseRepository.deleteByBatch(batch);

		// phir orders delete karo
		orderRepository.deleteByBatch(batch);

		// phir ratings delete karo
		ratingRepository.deleteByBatch(batch);

		// delete cart items referencing this batch
		cartRepository.deleteByBatch(batch);

		// finally batch delete
		batchRepository.delete(batch);

		return "Batch deleted successfully";
	}

	public List<Lecture> getLecturesByBatch(Long batchId) {
		return lectureRepository.findByBatchBatchIdOrderByLectureOrderAsc(batchId);
	}

	public Lecture updateLecture(Long lectureId, AddLectureDTO dto) {
		Lecture lecture = lectureRepository.findById(lectureId)
				.orElseThrow(() -> new RuntimeException("Lecture not found"));

		lecture.setTitle(dto.getTitle());
		lecture.setDescription(dto.getDescription());
		lecture.setVideoUrl(dto.getVideoUrl());
		lecture.setDuration(dto.getDuration());
		lecture.setLectureOrder(dto.getLectureOrder());
		lecture.setLectureType(dto.getLectureType() != null ? dto.getLectureType() : "RECORDED");

		return lectureRepository.save(lecture);
	}

	@Transactional
	public String deleteLecture(Long lectureId) {
		Lecture lecture = lectureRepository.findById(lectureId)
				.orElseThrow(() -> new RuntimeException("Lecture not found"));

		lectureProgressRepository.deleteByLecture(lecture);
		lectureRepository.delete(lecture);
		return "Lecture deleted successfully";
	}

}
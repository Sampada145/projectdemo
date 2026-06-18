package com.student.managment.service;

import java.util.List;
import com.student.managment.entity.Lecture;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import com.student.managment.dto.BatchDTO;
import com.student.managment.dto.CartDTO;
import com.student.managment.dto.CourseDTO;
import com.student.managment.dto.CourseDetailsDTO;
import com.student.managment.dto.MyCourseDTO;
import com.student.managment.dto.OrderConfirmDTO;
import com.student.managment.dto.PaymentVerifyDTO;
import com.student.managment.dto.RatingDTO;
import com.student.managment.dto.RazorpayOrderDTO;
import com.student.managment.dto.UpdateProfileDTO;
import com.student.managment.dto.UserProfileDTO;
import com.student.managment.dto.WishlistDTO;
import com.student.managment.entity.Batch;
import com.student.managment.entity.Cart;
import com.student.managment.entity.Course;

import com.student.managment.dto.LectureDTO;
import com.student.managment.entity.Order;
import com.student.managment.entity.Purchase;
import com.student.managment.entity.Rating;
import com.student.managment.entity.Student;
import com.student.managment.entity.User;
import com.student.managment.entity.Wishlist;
import com.student.managment.repository.BatchRepository;
import com.student.managment.repository.CartRepository;
import com.student.managment.repository.CourseRepository;
import com.student.managment.repository.LectureRepository;
import com.student.managment.repository.OrderRepository;
import com.student.managment.repository.PurchaseRepository;
import com.student.managment.repository.RatingRepository;
import com.student.managment.repository.StudentRepository;
import com.student.managment.repository.UserRepository;
import com.student.managment.repository.WishlistRepository;
import com.student.managment.repository.AttendanceRepository;
import com.student.managment.repository.LectureProgressRepository;
import com.student.managment.entity.Attendance;
import com.student.managment.entity.LectureProgress;
import com.student.managment.dto.AttendanceResponseDTO;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.HashMap;

@Service
public class StudentService {

	@Autowired
	private CourseRepository courseRepository;

	@Autowired
	private BatchRepository batchRepository;

	@Autowired
	private PurchaseRepository purchaseRepository;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private OrderRepository orderRepository;

	@Autowired
	private CartRepository cartRepository;

	@Autowired
	private StudentRepository studentRepository;

	@Autowired
	private EmailService emailService;

	@Autowired
	private PdfService pdfService;

	@Autowired
	private RatingRepository ratingRepository;

	@Autowired
	private WishlistRepository wishlistRepository;

	@Autowired
	private RazorpayClient razorpayClient;

	@Autowired
	private AttendanceRepository attendanceRepository;

	@Autowired
	private LectureProgressRepository lectureProgressRepository;

	@Value("${razorpay.key.secret}")
	private String razorpayKeySecret;

	@Value("${razorpay.key.id}")
	private String razorpayKeyId;

	@Value("${app.url}")
	private String appUrl;

	@Autowired
	private LectureRepository lectureRepository;

	// ================== ALL COURSES ==================
	@Transactional
	public List<CourseDTO> getAllCourses() {
		return courseRepository.findAll().stream().map(this::mapToCourseDTO).toList();
	}

	// ================== ADD TO CART ==================
	public String addToCart(Long courseId, Long batchId, String email) {

		User user = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("User not found"));

		Course course = courseRepository.findById(courseId).orElseThrow(() -> new RuntimeException("Course not found"));

		Batch batch = batchRepository.findById(batchId).orElseThrow(() -> new RuntimeException("Batch not found"));

		// batch belongs to course validation
		if (!batch.getCourse().getCourseId().equals(courseId)) {
			throw new RuntimeException("Invalid batch for selected course ❌");
		}

		// ❌ already purchased
		boolean alreadyPurchased = purchaseRepository.existsByUserAndCourseAndBatch(user, course, batch);
		if (alreadyPurchased) {
			throw new RuntimeException("You already purchased this batch ❌");
		}

		// ❌ already in cart
		boolean alreadyInCart = cartRepository
				.findByUserEmailAndCourse_CourseIdAndBatch_BatchId(email, courseId, batchId).isPresent();

		if (alreadyInCart) {
			throw new RuntimeException("This batch is already in cart 🛒");
		}

		Cart newCart = new Cart();
		newCart.setUserEmail(email);
		newCart.setCourse(course);
		newCart.setBatch(batch);
		newCart.setQuantity(1);

		cartRepository.save(newCart);

		return "Added to cart 🛒";
	}

	// ================== GET CART ==================
	public List<CartDTO> getCart(String email) {
		return cartRepository.findByUserEmail(email).stream().map(this::mapToCartDTO).toList();
	}

	// ================== CREATE ORDER ==================
	@Transactional
	public String createOrder(String email) {

		List<Order> existingOrders = orderRepository.findByUserEmailAndStatus(email, "PENDING");

		if (!existingOrders.isEmpty()) {
			orderRepository.deleteAll(existingOrders);
		}

		List<Cart> cartItems = cartRepository.findByUserEmail(email);

		if (cartItems.isEmpty()) {
			throw new RuntimeException("Cart is empty ❌");
		}

		for (Cart item : cartItems) {
			Order order = new Order();
			order.setUserEmail(email);
			order.setCourse(item.getCourse());
			order.setBatch(item.getBatch());
			order.setQuantity(item.getQuantity());
			order.setAmount(item.getCourse().getPrice() * item.getQuantity());
			order.setStatus("PENDING");
			order.setDate(java.time.LocalDateTime.now());

			orderRepository.save(order);
		}

		return "ORDER CREATED";
	}

	// ================== CONFIRM ORDER ==================

	@Transactional
	public String confirmOrder(String email, OrderConfirmDTO dto) {
		return confirmOrder(email, dto, "N/A", "N/A", "N/A");
	}

	@Transactional
	public String confirmOrder(String email, OrderConfirmDTO dto, String razorpayOrderId, String razorpayPaymentId,
			String razorpaySignature) {

		List<Order> orders = orderRepository.findByUserEmailAndStatus(email, "PENDING");

		if (orders.isEmpty()) {
			throw new RuntimeException("No pending orders ❌");
		}

		double totalAmount = 0;

		for (Order order : orders) {
			if ("COD".equalsIgnoreCase(dto.getPaymentMethod())) {
				order.setStatus("COD_PENDING");
			} else {
				order.setStatus("SUCCESS");
			}
			order.setApprovalStatus("PENDING");
			order.setPaymentId(razorpayPaymentId);

			order.setName(dto.getName());
			order.setAddress(dto.getAddress());
			order.setPhone(dto.getPhone());
			order.setCity(dto.getCity());
			order.setPincode(dto.getPincode());
			order.setPaymentMethod(dto.getPaymentMethod());

			totalAmount += order.getAmount();
			orderRepository.save(order);
		}

		cartRepository.deleteByUserEmail(email);

		User user = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("User not found"));

		byte[] pdfReceipt = pdfService.generateOrderReceipt(orders, user.getFirstName() + " " + user.getLastName(),
				user.getEmail(), dto.getPhone(), dto.getAddress(), dto.getCity(), dto.getPincode(), razorpayOrderId,
				razorpayPaymentId, razorpaySignature, dto.getPaymentMethod(), totalAmount);

		emailService
				.sendEmailWithAttachment(
						user.getEmail(), "Order Confirmed ✅", "Hello " + user.getFirstName()
								+ "\nYour payment was successful." + "\nPlease find attached your payment receipt.",
						pdfReceipt, "Payment_Receipt.pdf");

		return "PAYMENT SUCCESS";
	}

	// ================== MY COURSES ==================

	public List<MyCourseDTO> getMyCourses(String email) {

		User user = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("User not found"));

		List<Purchase> purchases = purchaseRepository.findByUser(user);

		return purchases.stream().map(p -> {
			Course course = p.getCourse();
			Batch batch = p.getBatch();

			// old purchases safety
			if (batch == null) {
				return MyCourseDTO.builder().courseId(course.getCourseId()).courseName(course.getCourseName())
						.price(course.getPrice()).imageUrl(course.getImageUrl()).batchId(null)
						.batchName("No Batch Assigned").averageRating(0.0).alreadyRated(false).build();
			}

			boolean alreadyRated = ratingRepository.existsByUserAndCourseAndBatch(user, course, batch);

			return MyCourseDTO.builder().courseId(course.getCourseId()).courseName(course.getCourseName())
					.price(course.getPrice()).imageUrl(course.getImageUrl()).batchId(batch.getBatchId())
					.batchName(batch.getBatchName()).averageRating(batch.getAverageRating()).alreadyRated(alreadyRated)
					.build();
		}).toList();
	}

	// ================== PROFILE ==================
	public ResponseEntity<UserProfileDTO> getUserProfile(String email) {

		User user = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("User not found"));

		Student student = studentRepository.findByUser(user).orElse(null);

		return ResponseEntity.ok(mapToUserProfileDTO(user, student));
	}

	// ================== UPDATE PROFILE ==================
	public ResponseEntity<UserProfileDTO> updateProfile(String email, UpdateProfileDTO dto) {

		User user = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("User not found"));

		user.setFirstName(dto.getFirstName());
		user.setLastName(dto.getLastName());
		userRepository.save(user);

		Student student = studentRepository.findByUser(user).orElse(null);
		if (student != null) {
			student.setName(dto.getFirstName());
			studentRepository.save(student);
		}

		return ResponseEntity.ok(mapToUserProfileDTO(user, student));
	}

	// ================== UPLOAD IMAGE ==================
	public ResponseEntity<UserProfileDTO> uploadImage(String email, MultipartFile file) {

		try {
			User user = userRepository.findByEmailIgnoreCase(email)
					.orElseThrow(() -> new RuntimeException("User not found"));

			String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
			String path = "uploads/" + fileName;

			java.nio.file.Files.createDirectories(java.nio.file.Paths.get("uploads"));
			java.nio.file.Files.write(java.nio.file.Paths.get(path), file.getBytes());

			user.setImageUrl(appUrl + "/" + path);
			userRepository.save(user);

			Student student = studentRepository.findByUser(user).orElse(null);

			return ResponseEntity.ok(mapToUserProfileDTO(user, student));

		} catch (Exception e) {
			return ResponseEntity.badRequest().build();
		}
	}

	// ================== SEARCH ==================
	@Transactional
	public List<CourseDTO> searchCourses(String keyword) {
		return courseRepository.searchCourses(keyword).stream().map(this::mapToCourseDTO).toList();
	}

	// ================== ADD RATING ==================
	public String addRating(String email, RatingDTO dto) {

		User user = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("User not found"));

		Course course = courseRepository.findById(dto.getCourseId())
				.orElseThrow(() -> new RuntimeException("Course not found"));

		Batch batch = batchRepository.findById(dto.getBatchId())
				.orElseThrow(() -> new RuntimeException("Batch not found"));

		boolean purchased = purchaseRepository.existsByUserAndCourseAndBatch(user, course, batch);
		if (!purchased) {
			throw new RuntimeException("You must purchase this batch first ❌");
		}

		if (ratingRepository.existsByUserAndCourseAndBatch(user, course, batch)) {
			throw new RuntimeException("You already rated this batch ❌");
		}

		Rating rating = new Rating();
		rating.setUser(user);
		rating.setCourse(course);
		rating.setBatch(batch);
		rating.setRating(dto.getRating());
		rating.setReview(dto.getReview());

		ratingRepository.save(rating);

		List<Rating> ratings = ratingRepository.findByBatch(batch);

		double avg = ratings.stream().mapToInt(Rating::getRating).average().orElse(0.0);

		batch.setAverageRating(avg);
		batchRepository.save(batch);

		return "Rating added successfully ⭐";
	}

	// ================== WISHLIST ==================
	public String addToWishlist(Long courseId, String email) {

		User student = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("Student not found"));

		Course course = courseRepository.findById(courseId).orElseThrow(() -> new RuntimeException("Course not found"));

		// ❌ already in wishlist
		if (wishlistRepository.findByStudentAndCourse(student, course).isPresent()) {
			throw new RuntimeException("Course already in wishlist ❤️");
		}

		// ❌ already in cart (same course any batch)
		boolean alreadyInCart = cartRepository.findByUserEmail(email).stream()
				.anyMatch(c -> c.getCourse().getCourseId().equals(courseId));

		if (alreadyInCart) {
			throw new RuntimeException("Course already in cart 🛒");
		}

		// ❌ already purchased
		boolean alreadyPurchased = purchaseRepository.findByUser(student).stream()
				.anyMatch(p -> p.getCourse().getCourseId().equals(courseId));

		if (alreadyPurchased) {
			throw new RuntimeException("Course already purchased ✅");
		}

		Wishlist wishlist = Wishlist.builder().student(student).course(course).build();

		wishlistRepository.save(wishlist);

		return "Added to wishlist ❤️";
	}

	public List<WishlistDTO> getWishlist(String email) {
		User student = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Student not found"));

		return wishlistRepository.findByStudent(student).stream().map(w -> WishlistDTO.builder()
				.wishlistId(w.getWishlistId()).courseId(w.getCourse().getCourseId())
				.courseName(w.getCourse().getCourseName())
				.teacherName(w.getCourse().getTeacher().getFirstName() + " " + w.getCourse().getTeacher().getLastName())
				.price(w.getCourse().getPrice()).imageUrl(w.getCourse().getImageUrl())

				.batches(w.getCourse().getBatches().stream()
						.map(batch -> BatchDTO.builder().batchId(batch.getBatchId()).batchName(batch.getBatchName())
								.startDate(batch.getStartDate()).endDate(batch.getEndDate())
								.durationInMonths(batch.getDurationInMonths()).averageRating(batch.getAverageRating())
								.courseId(w.getCourse().getCourseId()).build())
						.toList())
				.build()).toList();
	}

	public String removeFromWishlist(Long id) {
		wishlistRepository.deleteById(id);
		return "Removed from wishlist";
	}

	public String moveToCart(Long wishlistId, Long batchId, String email) {

		Wishlist wishlist = wishlistRepository.findById(wishlistId)
				.orElseThrow(() -> new RuntimeException("Wishlist item not found"));

		User user = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("User not found"));

		Course course = wishlist.getCourse();

		Batch batch = batchRepository.findById(batchId).orElseThrow(() -> new RuntimeException("Batch not found"));

		// ❌ already purchased
		if (purchaseRepository.existsByUserAndCourseAndBatch(user, course, batch)) {
			throw new RuntimeException("You already purchased this batch ❌");
		}

		// ❌ already in cart
		boolean alreadyInCart = cartRepository
				.findByUserEmailAndCourse_CourseIdAndBatch_BatchId(email, course.getCourseId(), batchId).isPresent();

		if (alreadyInCart) {
			throw new RuntimeException("This batch is already in cart 🛒");
		}

		Cart cart = new Cart();
		cart.setUserEmail(email);
		cart.setCourse(course);
		cart.setBatch(batch);
		cart.setQuantity(1);

		cartRepository.save(cart);

		wishlistRepository.deleteById(wishlistId);

		return "Moved to cart 🛒";
	}

	// ================== REMOVE CART ==================
	public String removeFromCart(Long id) {
		cartRepository.deleteById(id);
		return "Item removed";
	}

	// ================== UPDATE QUANTITY ==================
	public String updateQuantity(Long cartId, int quantity) {

		Cart cart = cartRepository.findById(cartId).orElseThrow(() -> new RuntimeException("Cart not found"));

		cart.setQuantity(quantity);
		cartRepository.save(cart);

		return "Quantity updated";
	}

	// =================== Create Razorpay Order ==================

	public RazorpayOrderDTO createRazorpayOrder(String email) {

		List<Cart> cartItems = cartRepository.findByUserEmail(email);

		if (cartItems.isEmpty()) {
			throw new RuntimeException("Cart is empty ❌");
		}

		double totalAmount = cartItems.stream().mapToDouble(item -> item.getCourse().getPrice() * item.getQuantity())
				.sum();

		try {
			org.json.JSONObject options = new org.json.JSONObject();
			options.put("amount", (int) (totalAmount * 100)); // paisa
			options.put("currency", "INR");
			options.put("receipt", "rcpt_" + System.currentTimeMillis());

			com.razorpay.Order razorpayOrder = razorpayClient.orders.create(options);

			return RazorpayOrderDTO.builder().razorpayOrderId(razorpayOrder.get("id"))
					.amount(razorpayOrder.get("amount")).currency(razorpayOrder.get("currency")).key(razorpayKeyId)
					.build();

		} catch (Exception e) {
			throw new RuntimeException("Razorpay order creation failed", e);
		}

	}

	// =================== Verify Payment ==================
	@Transactional
	public String verifyPayment(String email, PaymentVerifyDTO dto) {

		System.out.println("ORDER ID => " + dto.getRazorpayOrderId());
		System.out.println("PAYMENT ID => " + dto.getRazorpayPaymentId());
		System.out.println("SIGNATURE => " + dto.getRazorpaySignature());
		try {
			JSONObject options = new JSONObject();
			options.put("razorpay_order_id", dto.getRazorpayOrderId());
			options.put("razorpay_payment_id", dto.getRazorpayPaymentId());
			options.put("razorpay_signature", dto.getRazorpaySignature());

			boolean isValid = Utils.verifyPaymentSignature(options, razorpayKeySecret);

			if (!isValid) {
				throw new RuntimeException("Payment verification failed ❌");
			}

			OrderConfirmDTO confirmDTO = new OrderConfirmDTO();
			confirmDTO.setName(dto.getName());
			confirmDTO.setAddress(dto.getAddress());
			confirmDTO.setPhone(dto.getPhone());
			confirmDTO.setCity(dto.getCity());
			confirmDTO.setPincode(dto.getPincode());
			confirmDTO.setPaymentMethod(dto.getPaymentMethod());

			return confirmOrder(email, confirmDTO, dto.getRazorpayOrderId(), dto.getRazorpayPaymentId(),
					dto.getRazorpaySignature());

		} catch (Exception e) {
			throw new RuntimeException("Payment verification failed ❌", e);
		}

	}

	public CourseDetailsDTO getCourseDetails(Long courseId, Long batchId, String email) {

		User user = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("User not found"));

		Course course = courseRepository.findById(courseId).orElseThrow(() -> new RuntimeException("Course not found"));

		Batch batch = batchRepository.findById(batchId).orElseThrow(() -> new RuntimeException("Batch not found"));

		// batch belongs to course validation
		if (!batch.getCourse().getCourseId().equals(courseId)) {
			throw new RuntimeException("Invalid batch for selected course ❌");
		}

		// purchase validation (course + batch)
		boolean purchased = purchaseRepository.existsByUserAndCourseAndBatch(user, course, batch);

		if (!purchased) {
			throw new RuntimeException("Access Denied! Purchase this batch first ❌");
		}

		List<Lecture> lectures = lectureRepository.findByBatch_BatchIdOrderByLectureOrderAsc(batchId);

		int totalDuration = lectures.stream().mapToInt(Lecture::getDuration).sum();

		return CourseDetailsDTO.builder().courseId(course.getCourseId()).courseName(course.getCourseName())
				.description(course.getDescription()).imageUrl(course.getImageUrl()).price(course.getPrice())
				.totalLectures(lectures.size()).totalDuration(totalDuration).lectures(lectures.stream().map(l -> {
					boolean isCompleted = lectureProgressRepository.findByUserAndLecture(user, l)
							.map(LectureProgress::getCompleted).orElse(false);
					return LectureDTO.builder().lectureId(l.getLectureId()).title(l.getTitle())
							.description(l.getDescription()).videoUrl(l.getVideoUrl()).duration(l.getDuration())
							.lectureOrder(l.getLectureOrder()).completed(isCompleted)
							.lectureType(l.getLectureType() != null ? l.getLectureType() : "RECORDED").build();
				}).toList()).build();
	}

	// =================== MAPPERS ==================
	// MapStruct
	// ModelMapper
	private CourseDTO mapToCourseDTO(Course course) {
		return CourseDTO.builder().courseId(course.getCourseId()).teacherId(course.getTeacher().getUserId())
				.teacherName(course.getTeacher().getFirstName() + " " + course.getTeacher().getLastName())
				.courseName(course.getCourseName()).price(course.getPrice()).description(course.getDescription())
				.imageUrl(course.getImageUrl())
				.batches(course.getBatches().stream()
						.map(batch -> BatchDTO.builder().batchId(batch.getBatchId()).batchName(batch.getBatchName())
								.startDate(batch.getStartDate()).endDate(batch.getEndDate())
								.durationInMonths(batch.getDurationInMonths()).averageRating(batch.getAverageRating())
								.courseId(course.getCourseId()).build())
						.toList())
				.build();
	}

	private CartDTO mapToCartDTO(Cart cart) {
		CartDTO dto = new CartDTO();

		dto.setCartId(cart.getId());
		dto.setUserEmail(cart.getUserEmail());

		dto.setCourseId(cart.getCourse().getCourseId());
		dto.setCourseName(cart.getCourse().getCourseName());
		dto.setPrice(cart.getCourse().getPrice());
		dto.setQuantity(cart.getQuantity());
		dto.setTotalPrice(cart.getQuantity() * cart.getCourse().getPrice());
		dto.setImageUrl(cart.getCourse().getImageUrl());

		if (cart.getBatch() != null) {
			dto.setBatchId(cart.getBatch().getBatchId());
			dto.setBatchName(cart.getBatch().getBatchName());

			dto.setStartDate(cart.getBatch().getStartDate().toString());
			dto.setEndDate(cart.getBatch().getEndDate().toString());
		} else {
			dto.setBatchId(null);
			dto.setBatchName("No Batch Assigned");
			dto.setStartDate(null);
			dto.setEndDate(null);
		}

		return dto;
	}

	private UserProfileDTO mapToUserProfileDTO(User user, Student student) {
		UserProfileDTO dto = new UserProfileDTO();
		dto.setUserId(user.getUserId());
		dto.setFirstName(user.getFirstName());
		dto.setLastName(user.getLastName());
		dto.setEmail(user.getEmail());
		dto.setImageUrl(user.getImageUrl());
		dto.setAttendance(student != null ? student.getAttendance() : 0.0);
		return dto;
	}

	public Map<String, Object> getMyAttendance(Long batchId, String email) {
		User student = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("Student not found"));

		Batch batch = batchRepository.findById(batchId).orElseThrow(() -> new RuntimeException("Batch not found"));

		if (!purchaseRepository.existsByUserAndBatch(student, batch)) {
			throw new RuntimeException("Access Denied: You have not purchased this batch");
		}

		List<Attendance> attendances = attendanceRepository.findByStudentAndBatch(student, batch);

		List<AttendanceResponseDTO> listDTOs = attendances.stream()
				.map(r -> AttendanceResponseDTO.builder().attendanceId(r.getAttendanceId())
						.studentId(r.getStudent().getUserId())
						.studentName(r.getStudent().getFirstName() + " " + r.getStudent().getLastName())
						.email(r.getStudent().getEmail()).batchId(r.getBatch().getBatchId())
						.batchName(r.getBatch().getBatchName()).date(r.getDate()).status(r.getStatus()).build())
				.toList();

		long total = attendances.size();
		long presentCount = attendances.stream().filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus())).count();

		double percentage = total > 0 ? ((double) presentCount / total) * 100.0 : 0.0;

		Map<String, Object> response = new HashMap<>();
		response.put("attendances", listDTOs);
		response.put("totalClasses", total);
		response.put("presentClasses", presentCount);
		response.put("percentage", Math.round(percentage * 10.0) / 10.0);

		return response;
	}

	public String completeLecture(Long lectureId, String email) {
		User student = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("Student not found"));

		Lecture lecture = lectureRepository.findById(lectureId)
				.orElseThrow(() -> new RuntimeException("Lecture not found"));

		Batch batch = lecture.getBatch();
		if (batch == null || !purchaseRepository.existsByUserAndBatch(student, batch)) {
			throw new RuntimeException("Access Denied: You have not purchased this batch");
		}

		LectureProgress progress = lectureProgressRepository.findByUserAndLecture(student, lecture)
				.orElseGet(() -> LectureProgress.builder().user(student).lecture(lecture).build());

		progress.setCompleted(true);
		progress.setLastWatched(LocalDateTime.now());
		lectureProgressRepository.save(progress);

		return "Lecture marked as completed successfully";
	}

	public Map<String, Object> getCourseProgress(Long courseId, Long batchId, String email) {
		User student = userRepository.findByEmailIgnoreCase(email)
				.orElseThrow(() -> new RuntimeException("Student not found"));

		Course course = courseRepository.findById(courseId).orElseThrow(() -> new RuntimeException("Course not found"));

		Batch batch = batchRepository.findById(batchId).orElseThrow(() -> new RuntimeException("Batch not found"));

		if (!courseId.equals(batch.getCourse().getCourseId())) {
			throw new RuntimeException("Invalid batch for selected course");
		}

		if (!purchaseRepository.existsByUserAndBatch(student, batch)) {
			throw new RuntimeException("Access Denied: You have not purchased this batch");
		}

		List<Lecture> lectures = lectureRepository.findByBatch_BatchIdOrderByLectureOrderAsc(batchId);
		long totalLectures = lectures.size();

		long completedLectures = lectureProgressRepository.countCompletedByUserAndBatch(student, batch);

		double percentage = totalLectures > 0 ? ((double) completedLectures / totalLectures) * 100.0 : 0.0;

		Map<String, Object> response = new HashMap<>();
		response.put("totalLectures", totalLectures);
		response.put("completedLectures", completedLectures);
		response.put("percentage", Math.round(percentage * 10.0) / 10.0);

		return response;
	}
}
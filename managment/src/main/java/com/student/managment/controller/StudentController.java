package com.student.managment.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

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
import com.student.managment.service.StudentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/student")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class StudentController {

    @Autowired
    private StudentService studentService;

    @GetMapping("/all-courses")
    public List<CourseDTO> getAllCourses() {
        return studentService.getAllCourses();
    }

    @PostMapping("/add-to-cart")
    public ResponseEntity<String> addToCart(@RequestParam Long courseId,
                                            @RequestParam Long batchId,
                                            Authentication auth) {
        return ResponseEntity.ok(studentService.addToCart(courseId, batchId, auth.getName()));
    }

    @GetMapping("/cart")
    public List<CartDTO> getCart(Authentication auth) {
        return studentService.getCart(auth.getName());
    }

    @PostMapping("/create-order")
    public String createOrder(Authentication auth) {
        return studentService.createOrder(auth.getName());
    }

    @PostMapping("/create-razorpay-order")
    public RazorpayOrderDTO createRazorpayOrder(Authentication auth) {
        return studentService.createRazorpayOrder(auth.getName());
    }

    @PostMapping("/verify-payment")
    public String verifyPayment(Authentication auth,
                                @RequestBody PaymentVerifyDTO dto) {
        return studentService.verifyPayment(auth.getName(), dto);
    }
    
    @PostMapping("/confirm-order")
    public String confirmOrder(Authentication auth,
                               @Valid @RequestBody OrderConfirmDTO dto) {
        return studentService.confirmOrder(auth.getName(), dto);
    }
    @GetMapping("/my-courses")
    public List<MyCourseDTO> getMyCourses(Authentication auth) {
        return studentService.getMyCourses(auth.getName());
    }

    @DeleteMapping("/remove-from-cart/{id}")
    public String removeFromCart(@PathVariable Long id) {
        return studentService.removeFromCart(id);
    }

    @PutMapping("/update-quantity")
    public String updateQuantity(@RequestParam Long cartId, @RequestParam int quantity) {
        return studentService.updateQuantity(cartId, quantity);
    }

    @GetMapping("/profile")
    public ResponseEntity<UserProfileDTO> getProfile(Authentication auth) {
        return studentService.getUserProfile(auth.getName());
    }

    @PutMapping("/update-profile")
    public ResponseEntity<UserProfileDTO> updateProfile(Authentication auth, @Valid @RequestBody UpdateProfileDTO dto) {
        return studentService.updateProfile(auth.getName(), dto);
    }

    @PostMapping("/upload-image-file")
    public ResponseEntity<UserProfileDTO> uploadImage(Authentication auth,@RequestParam("file") MultipartFile file) {
        return studentService.uploadImage(auth.getName(), file);
    }

    @GetMapping("/search")
    public List<CourseDTO> searchCourses(@RequestParam String keyword) {
        return studentService.searchCourses(keyword);
    }

    @PostMapping("/rate-course")
    public String rateCourse(Authentication auth,
                             @RequestBody RatingDTO dto) {
        return studentService.addRating(auth.getName(), dto);
    }

    @PostMapping("/add-to-wishlist")
    public ResponseEntity<String> addToWishlist(@RequestParam Long courseId, Authentication auth) {
        return ResponseEntity.ok(studentService.addToWishlist(courseId, auth.getName()));
    }

    @GetMapping("/wishlist")
    public List<WishlistDTO> getWishlist(Authentication auth) {
        return studentService.getWishlist(auth.getName());
    }

    @DeleteMapping("/remove-from-wishlist/{id}")
    public String removeFromWishlist(@PathVariable Long id) {
        return studentService.removeFromWishlist(id);
    }

    @PostMapping("/move-to-cart/{wishlistId}")
    public String moveToCart(@PathVariable Long wishlistId, @RequestParam Long batchId, Authentication auth) {
        return studentService.moveToCart(wishlistId, batchId, auth.getName());
    }
    
    @GetMapping("/course/{courseId}/batch/{batchId}")
    public ResponseEntity<CourseDetailsDTO> getCourseDetails(@PathVariable Long courseId,
                                                             @PathVariable Long batchId,
                                                             Authentication auth) {
        return ResponseEntity.ok(
                studentService.getCourseDetails(courseId, batchId, auth.getName())
        );
    }

    @GetMapping("/my-attendance")
    public ResponseEntity<Map<String, Object>> getMyAttendance(@RequestParam Long batchId,
                                                               Authentication auth) {
        return ResponseEntity.ok(studentService.getMyAttendance(batchId, auth.getName()));
    }

    @PostMapping("/lecture/{lectureId}/complete")
    public ResponseEntity<String> completeLecture(@PathVariable Long lectureId,
                                                  Authentication auth) {
        return ResponseEntity.ok(studentService.completeLecture(lectureId, auth.getName()));
    }

    @GetMapping("/course/{courseId}/batch/{batchId}/progress")
    public ResponseEntity<Map<String, Object>> getCourseProgress(@PathVariable Long courseId,
                                                                 @PathVariable Long batchId,
                                                                 Authentication auth) {
        return ResponseEntity.ok(studentService.getCourseProgress(courseId, batchId, auth.getName()));
    }
}












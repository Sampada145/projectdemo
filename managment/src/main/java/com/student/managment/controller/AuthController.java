package com.student.managment.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.student.managment.dto.AuthResponse;
import com.student.managment.dto.UserDTO;
import com.student.managment.entity.User;
import com.student.managment.repository.UserRepository;
import com.student.managment.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class AuthController {

	@Autowired
	private UserService service;

	@Autowired
	private UserRepository repo;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@org.springframework.beans.factory.annotation.Value("${app.setup-secret}")
	private String setupSecret;

	// REGISTER
	@PostMapping("/register")
	public UserDTO register(@Valid @RequestBody UserDTO userDTO) {
		return service.register(userDTO);
	}

	// LOGIN
	@PostMapping("/login")
	public AuthResponse login(@RequestBody UserDTO userDTO) {

		String token = service.login(userDTO.getEmail(), userDTO.getPassword());

		User user = repo.findByEmailIgnoreCase(userDTO.getEmail())
				.orElseThrow(() -> new RuntimeException("User not found"));

		return new AuthResponse(token, user.getRole());
	}

	@PostMapping("/create-admin")
	public String createAdmin(@RequestBody UserDTO req, @org.springframework.web.bind.annotation.RequestHeader(value = "X-Setup-Secret", required = false) String secretHeader) {

		if (setupSecret == null || !setupSecret.equals(secretHeader)) {
			throw new RuntimeException("Unauthorized: Invalid setup secret ❌");
		}

		if (repo.existsByEmail(req.getEmail())) {
			return "Admin already exists ❌";
		}

		User user = User.builder().email(req.getEmail()).password(passwordEncoder.encode(req.getPassword()))
				.role("ADMIN").active(true).build();

		repo.save(user);

		return "Admin created";
	}

	@PostMapping("/forgot-password")
	public String forgotPassword(@org.springframework.web.bind.annotation.RequestParam("email") String email) {
		return service.initiateForgotPassword(email);
	}

	@PostMapping("/reset-password")
	public String resetPassword(@RequestBody java.util.Map<String, String> request) {
		String token = request.get("token");
		String password = request.get("password");
		if (token == null || password == null) {
			throw new RuntimeException("Token and password are required ❌");
		}
		return service.resetPassword(token, password);
	}
}

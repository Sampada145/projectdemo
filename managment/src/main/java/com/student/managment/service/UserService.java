package com.student.managment.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.student.managment.dto.UserDTO;
import com.student.managment.entity.Student;
import com.student.managment.entity.User;
import com.student.managment.repository.StudentRepository;
import com.student.managment.repository.UserRepository;
import com.student.managment.security.JwtUtil;

@Service
public class UserService {

    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private EmailService emailService;
    
    @Autowired
    private StudentRepository studentRepository;

    public UserDTO register(UserDTO dto) {

        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already exists ❌");
        }

        User user = User.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .role("STUDENT")
                .active(true)
                .imageUrl(dto.getImageUrl())
                .build();

        // SAVE USER
        User savedUser = userRepository.save(user);

      
        Student student = Student.builder()
                .name(savedUser.getFirstName())
                .email(savedUser.getEmail())
                .attendance(0.0)
                .user(savedUser)
                .build();

        studentRepository.save(student);

        //  EMAIL 
        emailService.sendEmail(
                savedUser.getEmail(),
                "Welcome to Student Management System 🎉",
                "Hello " + savedUser.getFirstName() + ",\n\n" +

                "🎯 Your account has been created successfully!\n\n" +

                "📌 Account Details:\n" +
                "----------------------------------\n" +
                "👤 Name: " + savedUser.getFirstName() + " " + savedUser.getLastName() + "\n" +
                "📧 Email: " + savedUser.getEmail() + "\n" +
                "🛡 Role: " + savedUser.getRole() + "\n" +
                "📅 Registration Date: " + java.time.LocalDate.now() + "\n" +
                "⏰ Registration Time: " + java.time.LocalTime.now().withNano(0) + "\n" +
                "----------------------------------\n\n" +

                "🚀 You can now login and start learning.\n\n" +

                "💡 Features available:\n" +
                "✔ Browse Courses\n" +
                "✔ Add to Cart\n" +
                "✔ Purchase Courses\n" +
                "✔ Track Learning Progress\n\n" +

                "If you did not create this account, please contact support immediately.\n\n" +

                "Regards,\n" +
                "Student Management Team"
        );

        return UserDTO.builder()
                .userId(savedUser.getUserId())
                .firstName(savedUser.getFirstName())
                .lastName(savedUser.getLastName())
                .email(savedUser.getEmail())
                .role(savedUser.getRole())
                .active(savedUser.getActive())
                .imageUrl(savedUser.getImageUrl())
                .build();
    }
    // LOGIN
    public String login(String email, String password) {

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        if (user.getActive() != null && !user.getActive()) {
            throw new RuntimeException("User is deactivated");
        }

        return jwtUtil.generateToken(user.getEmail(), user.getRole());
    }

    @Autowired
    private com.student.managment.repository.PasswordResetTokenRepository passwordResetTokenRepository;

    @org.springframework.transaction.annotation.Transactional
    public String initiateForgotPassword(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        // Delete existing token if any
        passwordResetTokenRepository.deleteByUser(user);

        String token = java.util.UUID.randomUUID().toString();
        com.student.managment.entity.PasswordResetToken resetToken = com.student.managment.entity.PasswordResetToken.builder()
                .token(token)
                .user(user)
                .expiryDate(java.time.LocalDateTime.now().plusMinutes(15))
                .build();

        passwordResetTokenRepository.save(resetToken);

        String resetLink = frontendUrl + "/reset-password?token=" + token;
        emailService.sendEmail(
                user.getEmail(),
                "Reset Password request 🔒",
                "Hello " + user.getFirstName() + ",\n\n" +
                "You requested a password reset. Please click the link below to set a new password:\n" +
                resetLink + "\n\n" +
                "This link will expire in 15 minutes.\n\n" +
                "If you did not make this request, please ignore this email.\n\n" +
                "Regards,\n" +
                "Student Management Team"
        );

        return "Password reset link sent to your email ✉️";
    }

    @org.springframework.transaction.annotation.Transactional
    public String resetPassword(String token, String newPassword) {
        com.student.managment.entity.PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid password reset token ❌"));

        if (resetToken.getExpiryDate().isBefore(java.time.LocalDateTime.now())) {
            passwordResetTokenRepository.delete(resetToken);
            throw new RuntimeException("Password reset token has expired ❌");
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Delete token after successful reset
        passwordResetTokenRepository.delete(resetToken);

        return "Password updated successfully ✅";
    }
}
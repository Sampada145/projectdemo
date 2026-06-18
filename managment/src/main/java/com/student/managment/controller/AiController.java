package com.student.managment.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.student.managment.service.AiService;
import java.util.Map;

@RestController
@RequestMapping("/api/user/ai")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class AiController {

    @Autowired
    private AiService aiService;

    @PostMapping("/chat")
    public Map<String, String> getChatReply(@RequestBody Map<String, String> request) {
        String message = request.get("message");
        if (message == null || message.trim().isEmpty()) {
            return Map.of("reply", "Please enter a valid message! 💬");
        }
        return aiService.getChatReply(message);
    }
}

package com.student.managment.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import com.student.managment.entity.Notification;
import com.student.managment.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping(value = "/subscribe", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribe(@RequestParam String email) {
        return notificationService.subscribe(email);
    }

    @GetMapping
    public List<Notification> getNotifications(Authentication auth) {
        return notificationService.getNotifications(auth.getName());
    }

    @GetMapping("/unread")
    public List<Notification> getUnreadNotifications(Authentication auth) {
        return notificationService.getUnreadNotifications(auth.getName());
    }

    @PostMapping("/mark-read")
    public void markAllAsRead(Authentication auth) {
        notificationService.markAllAsRead(auth.getName());
    }
}

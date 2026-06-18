package com.student.managment.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import com.student.managment.entity.Notification;
import com.student.managment.entity.User;
import com.student.managment.repository.NotificationRepository;
import com.student.managment.repository.UserRepository;

@Service
public class NotificationService {

    private final Map<String, List<SseEmitter>> emitters = new ConcurrentHashMap<>();

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    public SseEmitter subscribe(String email) {
        String cleanEmail = email.toLowerCase().trim();
        SseEmitter emitter = new SseEmitter(24 * 60 * 60 * 1000L); // 24 hours timeout

        emitters.computeIfAbsent(cleanEmail, k -> new ArrayList<>()).add(emitter);

        emitter.onCompletion(() -> removeEmitter(cleanEmail, emitter));
        emitter.onTimeout(() -> removeEmitter(cleanEmail, emitter));
        emitter.onError((ex) -> removeEmitter(cleanEmail, emitter));

        try {
            emitter.send(SseEmitter.event().name("INIT").data("Notification connection established ✅"));
        } catch (IOException e) {
            removeEmitter(cleanEmail, emitter);
        }

        return emitter;
    }

    private void removeEmitter(String email, SseEmitter emitter) {
        List<SseEmitter> list = emitters.get(email);
        if (list != null) {
            list.remove(emitter);
            if (list.isEmpty()) {
                emitters.remove(email);
            }
        }
    }

    @Transactional
    public void sendNotification(String email, String message) {
        String cleanEmail = email.toLowerCase().trim();
        User user = userRepository.findByEmailIgnoreCase(cleanEmail).orElse(null);
        if (user == null) return;

        // Save to DB
        Notification notification = Notification.builder()
                .user(user)
                .message(message)
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        Notification saved = notificationRepository.save(notification);

        // Send to active SSE streams
        List<SseEmitter> list = emitters.get(cleanEmail);
        if (list != null) {
            List<SseEmitter> deadEmitters = new ArrayList<>();
            for (SseEmitter emitter : list) {
                try {
                    emitter.send(SseEmitter.event().name("notification").data(saved));
                } catch (Exception e) {
                    deadEmitters.add(emitter);
                }
            }
            for (SseEmitter dead : deadEmitters) {
                removeEmitter(cleanEmail, dead);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<Notification> getNotifications(String email) {
        return notificationRepository.findByUserEmailIgnoreCaseOrderByCreatedAtDesc(email);
    }

    @Transactional(readOnly = true)
    public List<Notification> getUnreadNotifications(String email) {
        return notificationRepository.findByUserEmailIgnoreCaseAndIsReadFalse(email);
    }

    @Transactional
    public void markAllAsRead(String email) {
        List<Notification> unread = notificationRepository.findByUserEmailIgnoreCaseAndIsReadFalse(email);
        for (Notification n : unread) {
            n.setIsRead(true);
        }
        notificationRepository.saveAll(unread);
    }
}

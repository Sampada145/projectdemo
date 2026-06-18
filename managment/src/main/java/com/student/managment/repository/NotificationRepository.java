package com.student.managment.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.student.managment.entity.Notification;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserEmailIgnoreCaseOrderByCreatedAtDesc(String email);
    List<Notification> findByUserEmailIgnoreCaseAndIsReadFalse(String email);
}

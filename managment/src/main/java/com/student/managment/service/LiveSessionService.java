package com.student.managment.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.student.managment.entity.Batch;
import com.student.managment.entity.LiveSession;
import com.student.managment.repository.BatchRepository;
import com.student.managment.repository.LiveSessionRepository;
import com.student.managment.repository.PurchaseRepository;

@Service
public class LiveSessionService {

    @Autowired
    private LiveSessionRepository liveSessionRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Transactional
    public LiveSession scheduleSession(Long batchId, LiveSession sessionDetails) {
        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        sessionDetails.setBatch(batch);
        LiveSession saved = liveSessionRepository.save(sessionDetails);

        purchaseRepository.findByBatch(batch).forEach(p -> {
            notificationService.sendNotification(p.getUser().getEmail(), 
                "Live Session scheduled: '" + saved.getTitle() + "' at " + saved.getStartTime().toString());
        });

        return saved;
    }

    @Transactional(readOnly = true)
    public List<LiveSession> getSessionsByBatch(Long batchId) {
        return liveSessionRepository.findByBatchBatchIdOrderByStartTimeAsc(batchId);
    }
}

package com.student.managment.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.student.managment.entity.LiveSession;
import com.student.managment.service.LiveSessionService;

@RestController
@RequestMapping("/api/live-sessions")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class LiveSessionController {

    @Autowired
    private LiveSessionService liveSessionService;

    @PostMapping("/batch/{batchId}")
    public ResponseEntity<LiveSession> scheduleSession(@PathVariable Long batchId,
                                                       @RequestBody LiveSession session) {
        return ResponseEntity.ok(liveSessionService.scheduleSession(batchId, session));
    }

    @GetMapping("/batch/{batchId}")
    public ResponseEntity<List<LiveSession>> getSessionsByBatch(@PathVariable Long batchId) {
        return ResponseEntity.ok(liveSessionService.getSessionsByBatch(batchId));
    }
}

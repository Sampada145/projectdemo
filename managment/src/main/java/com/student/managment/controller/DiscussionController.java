package com.student.managment.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.student.managment.entity.DiscussionComment;
import com.student.managment.entity.DiscussionPost;
import com.student.managment.service.DiscussionService;

@RestController
@RequestMapping("/api/discussions")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class DiscussionController {

    @Autowired
    private DiscussionService discussionService;

    @PostMapping("/batch/{batchId}")
    public ResponseEntity<DiscussionPost> createPost(@PathVariable Long batchId,
                                                     @RequestBody DiscussionPost post,
                                                     Authentication auth) {
        return ResponseEntity.ok(discussionService.createPost(batchId, auth.getName(), post));
    }

    @GetMapping("/batch/{batchId}")
    public ResponseEntity<List<DiscussionPost>> getPostsByBatch(@PathVariable Long batchId) {
        return ResponseEntity.ok(discussionService.getPostsByBatch(batchId));
    }

    @GetMapping("/post/{postId}")
    public ResponseEntity<DiscussionPost> getPostById(@PathVariable Long postId) {
        return ResponseEntity.ok(discussionService.getPostById(postId));
    }

    @PostMapping("/post/{postId}/comment")
    public ResponseEntity<DiscussionComment> addComment(@PathVariable Long postId,
                                                        @RequestBody DiscussionComment comment,
                                                        Authentication auth) {
        return ResponseEntity.ok(discussionService.addComment(postId, auth.getName(), comment));
    }
}

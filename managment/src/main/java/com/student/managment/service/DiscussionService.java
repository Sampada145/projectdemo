package com.student.managment.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.student.managment.entity.Batch;
import com.student.managment.entity.DiscussionComment;
import com.student.managment.entity.DiscussionPost;
import com.student.managment.entity.User;
import com.student.managment.repository.BatchRepository;
import com.student.managment.repository.DiscussionCommentRepository;
import com.student.managment.repository.DiscussionPostRepository;
import com.student.managment.repository.PurchaseRepository;
import com.student.managment.repository.UserRepository;

@Service
public class DiscussionService {

    @Autowired
    private DiscussionPostRepository postRepository;

    @Autowired
    private DiscussionCommentRepository commentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Transactional
    public DiscussionPost createPost(Long batchId, String email, DiscussionPost postDetails) {
        User author = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Author not found"));
        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new RuntimeException("Batch not found"));

        DiscussionPost post = DiscussionPost.builder()
                .batch(batch)
                .author(author)
                .title(postDetails.getTitle())
                .content(postDetails.getContent())
                .createdAt(LocalDateTime.now())
                .comments(new ArrayList<>())
                .build();

        DiscussionPost saved = postRepository.save(post);

        purchaseRepository.findByBatch(batch).forEach(p -> {
            if (!p.getUser().getEmail().equalsIgnoreCase(email)) {
                notificationService.sendNotification(p.getUser().getEmail(), 
                    author.getFirstName() + " posted in Discussion Board: '" + saved.getTitle() + "'");
            }
        });

        User teacher = batch.getCourse().getTeacher();
        if (teacher != null && !teacher.getEmail().equalsIgnoreCase(email)) {
            notificationService.sendNotification(teacher.getEmail(), 
                author.getFirstName() + " posted in Discussion Board: '" + saved.getTitle() + "'");
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public List<DiscussionPost> getPostsByBatch(Long batchId) {
        return postRepository.findByBatchBatchIdOrderByCreatedAtDesc(batchId);
    }

    @Transactional(readOnly = true)
    public DiscussionPost getPostById(Long postId) {
        return postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
    }

    @Transactional
    public DiscussionComment addComment(Long postId, String email, DiscussionComment commentDetails) {
        User author = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Author not found"));
        DiscussionPost post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        DiscussionComment comment = DiscussionComment.builder()
                .post(post)
                .author(author)
                .content(commentDetails.getContent())
                .createdAt(LocalDateTime.now())
                .build();

        DiscussionComment saved = commentRepository.save(comment);

        if (!post.getAuthor().getEmail().equalsIgnoreCase(email)) {
            notificationService.sendNotification(post.getAuthor().getEmail(), 
                author.getFirstName() + " replied to your post: '" + post.getTitle() + "'");
        }

        return saved;
    }
}

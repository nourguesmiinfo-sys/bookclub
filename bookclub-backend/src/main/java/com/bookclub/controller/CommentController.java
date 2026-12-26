
package com.bookclub.controller;

import com.bookclub.entity.Comment;
import com.bookclub.service.CommentService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    // Get all comments for a post
    @GetMapping("/posts/{postId}/comments")
    public ResponseEntity<?> getComments(@PathVariable Long postId) {
        try {
            List<Map<String, Object>> comments =
                    commentService.getComments(postId)
                            .stream()
                            .map(this::toResponse)
                            .toList();

            return ResponseEntity.ok(comments);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Publish a comment
    @PostMapping("/posts/{postId}/comments")
    public ResponseEntity<?> createComment(
            @PathVariable Long postId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        try {
            Comment comment = commentService.createComment(
                    postId,
                    authentication.getName(),
                    request.get("content")
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(toResponse(comment));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Delete a comment
    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<?> deleteComment(
            @PathVariable Long commentId,
            Authentication authentication) {

        try {
            commentService.deleteComment(
                    commentId,
                    authentication.getName()
            );

            return ResponseEntity.ok(
                    Map.of("message", "Comment deleted successfully")
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Convert Comment entity to JSON response
    private Map<String, Object> toResponse(Comment comment) {
        return Map.of(
                "id", comment.getId(),
                "content", comment.getContent(),
                "createdAt", comment.getCreatedAt(),
                "authorName", comment.getAuthor().getName(),
                "authorEmail", comment.getAuthor().getEmail()
        );
    }
}

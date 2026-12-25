package com.bookclub.controller;

import com.bookclub.service.PostLikeService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/posts")
public class PostLikeController {

    private final PostLikeService postLikeService;

    public PostLikeController(PostLikeService postLikeService) {
        this.postLikeService = postLikeService;
    }

    @PostMapping("/{postId}/likes")
    public ResponseEntity<?> likePost(
            @PathVariable Long postId,
            Authentication authentication) {

        try {
            postLikeService.likePost(postId, authentication.getName());

            return ResponseEntity.ok(
                    Map.of("message", "Post liked successfully")
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{postId}/likes")
    public ResponseEntity<?> unlikePost(
            @PathVariable Long postId,
            Authentication authentication) {

        try {
            postLikeService.unlikePost(postId, authentication.getName());

            return ResponseEntity.ok(
                    Map.of("message", "Like removed successfully")
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{postId}/likes")
    public ResponseEntity<?> getLikes(
            @PathVariable Long postId,
            Authentication authentication) {

        try {
            long count = postLikeService.countLikes(postId);
            boolean likedByCurrentUser =
                    postLikeService.hasUserLiked(postId, authentication.getName());

            return ResponseEntity.ok(
                    Map.of(
                            "count", count,
                            "likedByCurrentUser", likedByCurrentUser
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
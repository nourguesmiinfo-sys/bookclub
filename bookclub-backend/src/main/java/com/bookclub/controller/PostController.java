
package com.bookclub.controller;

import com.bookclub.entity.Post;
import com.bookclub.service.PostService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    public record PostRequest(String content) {}

    public record PostResponse(
            Long id,
            String content,
            String createdAt,
            String authorName,
            String authorEmail
    ) {}

    // GENERAL DISCUSSIONS

    @GetMapping
    public List<PostResponse> getAllPosts() {
        return postService.getAllPosts()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> createPost(
            @RequestBody PostRequest request,
            Authentication authentication
    ) {
        try {
            Post post = postService.createPost(
                    authentication.getName(),
                    request.content()
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(toResponse(post));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // COMMUNITY DISCUSSIONS

    @GetMapping("/communities/{communityId}")
    public ResponseEntity<?> getCommunityPosts(
            @PathVariable Long communityId,
            Authentication authentication
    ) {
        try {
            List<PostResponse> result = postService
                    .getCommunityPosts(
                            communityId,
                            authentication.getName()
                    )
                    .stream()
                    .map(this::toResponse)
                    .toList();

            return ResponseEntity.ok(result);

        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", e.getMessage()));

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/communities/{communityId}")
    public ResponseEntity<?> createCommunityPost(
            @PathVariable Long communityId,
            @RequestBody PostRequest request,
            Authentication authentication
    ) {
        try {
            Post post = postService.createCommunityPost(
                    communityId,
                    authentication.getName(),
                    request.content()
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(toResponse(post));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));

        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", e.getMessage()));

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // EDIT AND DELETE

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePost(
            @PathVariable Long id,
            Authentication authentication
    ) {
        try {
            postService.deletePost(id, authentication.getName());

            return ResponseEntity.ok(
                    Map.of("message", "Post deleted successfully.")
            );

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePost(
            @PathVariable Long id,
            @RequestBody PostRequest request,
            Authentication authentication
    ) {
        try {
            Post post = postService.updatePost(
                    id,
                    authentication.getName(),
                    request.content()
            );

            return ResponseEntity.ok(toResponse(post));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    private PostResponse toResponse(Post post) {
        return new PostResponse(
                post.getId(),
                post.getContent(),
                post.getCreatedAt().toString(),
                post.getAuthor().getName(),
                post.getAuthor().getEmail()
        );
    }
}

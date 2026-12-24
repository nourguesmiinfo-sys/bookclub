package com.bookclub.controller;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.Book;
import com.bookclub.entity.ReadingProgress;
import com.bookclub.repository.BookRepository;
import com.bookclub.repository.ReadingProgressRepository;
import com.bookclub.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reading-progress")
public class ReadingProgressController {

    private final ReadingProgressRepository progressRepository;
    private final BookRepository books;
    private final UserRepository users;

    public ReadingProgressController(
            ReadingProgressRepository progressRepository,
            BookRepository books,
            UserRepository users) {
        this.progressRepository = progressRepository;
        this.books = books;
        this.users = users;
    }

    @GetMapping
    public List<ProgressView> getMyProgress(Principal principal) {
        AppUser user = users.findByEmail(principal.getName()).orElseThrow();

        return progressRepository.findByUserId(user.getId())
                .stream()
                .map(this::toView)
                .toList();
    }

    @GetMapping("/{bookId}")
    public ResponseEntity<ProgressView> getBookProgress(
            @PathVariable Long bookId,
            Principal principal) {

        AppUser user = users.findByEmail(principal.getName()).orElseThrow();

        return progressRepository
                .findByUserIdAndBookId(user.getId(), bookId)
                .map(progress -> ResponseEntity.ok(toView(progress)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{bookId}")
    public ResponseEntity<?> updateProgress(
            @PathVariable Long bookId,
            @RequestBody ProgressRequest request,
            Principal principal) {

        AppUser user = users.findByEmail(principal.getName()).orElseThrow();

        if (request.status() == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Please select a reading status."));
        }

        Book book = books.findById(bookId).orElse(null);

        if (book == null) {
            return ResponseEntity.notFound().build();
        }

        ReadingProgress progress = progressRepository
                .findByUserIdAndBookId(user.getId(), bookId)
                .orElseGet(() -> {
                    ReadingProgress newProgress = new ReadingProgress();
                    newProgress.setUser(user);
                    newProgress.setBook(book);
                    return newProgress;
                });

        try {
            progress.setStatus(
                    ReadingProgress.Status.valueOf(request.status())
            );
        } catch (IllegalArgumentException error) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid reading status."));
        }

        ReadingProgress saved = progressRepository.save(progress);

        return ResponseEntity.ok(toView(saved));
    }

    private ProgressView toView(ReadingProgress progress) {
        return new ProgressView(
                progress.getBook().getId(),
                progress.getStatus().name(),
                progress.getUpdatedAt()
        );
    }

    public record ProgressRequest(String status) {}

    public record ProgressView(
            Long bookId,
            String status,
            java.time.LocalDateTime updatedAt
    ) {}
}
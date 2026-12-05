
package com.bookclub.controller;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.Author;
import com.bookclub.entity.Book;
import com.bookclub.entity.UserRole;
import com.bookclub.repository.AuthorRepository;
import com.bookclub.repository.BookRepository;
import com.bookclub.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/authors")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthorController {

    private final AuthorRepository authorRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public AuthorController(
            AuthorRepository authorRepository,
            BookRepository bookRepository,
            UserRepository userRepository) {
        this.authorRepository = authorRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    public record BookSummary(
            Long id,
            String title,
            String genre,
            String coverUrl,
            String readingTime
    ) {}

    public record AuthorProfile(
            Long id,
            String name,
            String biography,
            String photoUrl,
            List<BookSummary> books
    ) {}

    public record UpdateAuthorRequest(
            String biography,
            String photoUrl
    ) {}

    @GetMapping("/{id}")
    public ResponseEntity<?> getAuthorProfile(@PathVariable Long id) {

        Optional<Author> optionalAuthor = authorRepository.findById(id);

        if (optionalAuthor.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Author not found"));
        }

        return ResponseEntity.ok(buildProfile(optionalAuthor.get()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAuthorProfile(
            @PathVariable Long id,
            @RequestBody UpdateAuthorRequest request,
            Principal principal) {

        AppUser user = userRepository.findByEmail(principal.getName())
                .orElse(null);

        if (user == null || user.getRole() != UserRole.AUTHOR) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only authors can update profiles"));
        }

        Author author = authorRepository.findById(id).orElse(null);

        if (author == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Author not found"));
        }

        if (!author.getName().equalsIgnoreCase(user.getName())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "You cannot update another author's profile"));
        }

        author.setBiography(request.biography());
        author.setPhotoUrl(request.photoUrl());

        Author savedAuthor = authorRepository.save(author);

        return ResponseEntity.ok(buildProfile(savedAuthor));
    }

    private AuthorProfile buildProfile(Author author) {

        List<BookSummary> books = bookRepository
                .findByAuthor_Id(author.getId())
                .stream()
                .map(book -> new BookSummary(
                        book.getId(),
                        book.getTitle(),
                        book.getGenre(),
                        book.getCoverUrl(),
                        book.getReadingTime()
                ))
                .toList();

        return new AuthorProfile(
                author.getId(),
                author.getName(),
                author.getBiography(),
                author.getPhotoUrl(),
                books
        );
    }
}


package com.bookclub.controller;

import com.bookclub.entity.*;
import com.bookclub.repository.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api")
public class BookController {

 private final BookRepository books;
 private final FavoriteRepository favorites;
 private final ReviewRepository reviews;
 private final ReadingProgressRepository readingProgress;
 private final UserRepository users;
 private final AuthorRepository authors;

 public BookController(
         BookRepository b,
         FavoriteRepository f,
         ReviewRepository r,
         ReadingProgressRepository rp,
         UserRepository u,
         AuthorRepository a
 ) {
  books = b;
  favorites = f;
  reviews = r;
  readingProgress = rp;
  users = u;
  authors = a;
 }

 // Get all books or search books
 @GetMapping("/books")
 public List<BookView> all(@RequestParam(required = false) String search) {
  List<Book> result;

  if (search == null || search.isBlank()) {
   result = books.findAll();
  } else {
   result = books.findByTitleContainingIgnoreCaseOrAuthor_NameContainingIgnoreCase(
           search, search
   );
  }

  return result.stream().map(this::toBookView).toList();
 }

 // Get one book
 @GetMapping("/books/{id}")
 public ResponseEntity<BookView> one(@PathVariable Long id) {
  return books.findById(id)
          .map(book -> ResponseEntity.ok(toBookView(book)))
          .orElse(ResponseEntity.notFound().build());
 }

 // Convert Book entity into a frontend-friendly response
 private BookView toBookView(Book book) {
  Author author = book.getAuthor();

  return new BookView(
          book.getId(),
          book.getTitle(),
          author.getName(),
          book.getDescription(),
          book.getGenre(),
          book.getCoverUrl(),
          book.getReadingTime(),
          author.getId()
  );
 }

 public record PublishBookRequest(
         String title,
         String description,
         String genre,
         String coverUrl,
         String readingTime
 ) {}

 public record BookView(
         Long id,
         String title,
         String author,
         String description,
         String genre,
         String coverUrl,
         String readingTime,
         Long authorId
 ) {}

 // Publish book
 @PostMapping("/books")
 public ResponseEntity<?> publishBook(
         @RequestBody PublishBookRequest request,
         Principal principal
 ) {
  AppUser user = users.findByEmail(principal.getName()).orElseThrow();

  if (user.getRole() != UserRole.AUTHOR) {
   return ResponseEntity.status(HttpStatus.FORBIDDEN)
           .body(Map.of("message", "Only authors can publish books."));
  }

  if (request.title() == null || request.title().isBlank()) {
   return ResponseEntity.badRequest()
           .body(Map.of("message", "Book title is required."));
  }

  Author author = authors.findByNameIgnoreCase(user.getName())
          .orElseGet(() -> authors.save(
                  new Author(user.getName(), null, null)
          ));

  Book book = new Book(
          request.title().trim(),
          author,
          request.description(),
          request.genre(),
          request.coverUrl(),
          request.readingTime()
  );

  Book saved = books.save(book);

  return ResponseEntity.status(HttpStatus.CREATED)
          .body(toBookView(saved));
 }

 // Edit own published book
 @PutMapping("/books/{id}")
 @Transactional
 public ResponseEntity<?> updateBook(
         @PathVariable Long id,
         @RequestBody PublishBookRequest request,
         Principal principal
 ) {
  AppUser user = users.findByEmail(principal.getName()).orElseThrow();

  if (user.getRole() != UserRole.AUTHOR &&
          user.getRole() != UserRole.ADMIN) {
   return ResponseEntity.status(HttpStatus.FORBIDDEN)
           .body(Map.of("message", "You are not allowed to edit books."));
  }

  Book book = books.findById(id).orElse(null);

  if (book == null) {
   return ResponseEntity.notFound().build();
  }

  if (user.getRole() != UserRole.ADMIN &&
          (book.getAuthor() == null ||
                  !book.getAuthor().getName().equalsIgnoreCase(user.getName()))) {
   return ResponseEntity.status(HttpStatus.FORBIDDEN)
           .body(Map.of("message", "You can only edit your own books."));
  }

  if (request.title() == null || request.title().isBlank()) {
   return ResponseEntity.badRequest()
           .body(Map.of("message", "Book title is required."));
  }

  book.setTitle(request.title().trim());
  book.setDescription(request.description());
  book.setGenre(request.genre());
  book.setCoverUrl(request.coverUrl());
  book.setReadingTime(request.readingTime());

  Book updated = books.save(book);

  return ResponseEntity.ok(toBookView(updated));
 }

 // Delete own published book
 @DeleteMapping("/books/{id}")
 @Transactional
 public ResponseEntity<?> deleteBook(
         @PathVariable Long id,
         Principal principal
 ) {
  AppUser user = users.findByEmail(principal.getName()).orElseThrow();

  if (user.getRole() != UserRole.AUTHOR &&
          user.getRole() != UserRole.ADMIN) {
   return ResponseEntity.status(HttpStatus.FORBIDDEN)
           .body(Map.of("message", "You are not allowed to delete books."));
  }

  Book book = books.findById(id).orElse(null);

  if (book == null) {
   return ResponseEntity.notFound().build();
  }

  if (user.getRole() != UserRole.ADMIN &&
          (book.getAuthor() == null ||
                  !book.getAuthor().getName().equalsIgnoreCase(user.getName()))) {
   return ResponseEntity.status(HttpStatus.FORBIDDEN)
           .body(Map.of("message", "You can only delete your own books."));
  }

  // Remove related records first
  favorites.deleteByBookId(id);
  reviews.deleteByBookId(id);
  readingProgress.deleteByBookId(id);

  books.delete(book);

  return ResponseEntity.ok(
          Map.of("message", "Book deleted successfully.")
  );
 }

 // Get favorites
 @GetMapping("/favorites")
 public List<BookView> myFavorites(Principal p) {
  AppUser u = users.findByEmail(p.getName()).orElseThrow();

  return favorites.findByUserId(u.getId())
          .stream()
          .map(Favorite::getBook)
          .map(this::toBookView)
          .toList();
 }

 // Add favorite
 @PostMapping("/favorites/{bookId}")
 public ResponseEntity<?> addFavorite(
         @PathVariable Long bookId,
         Principal p
 ) {
  AppUser u = users.findByEmail(p.getName()).orElseThrow();
  Book b = books.findById(bookId).orElseThrow();

  if (!favorites.existsByUserIdAndBookId(u.getId(), bookId)) {
   favorites.save(new Favorite(u, b));
  }

  return ResponseEntity.ok(
          Map.of("message", "Added to your library")
  );
 }

 // Remove favorite
 @DeleteMapping("/favorites/{bookId}")
 public ResponseEntity<?> removeFavorite(
         @PathVariable Long bookId,
         Principal p
 ) {
  AppUser u = users.findByEmail(p.getName()).orElseThrow();

  favorites.deleteByUserIdAndBookId(u.getId(), bookId);

  return ResponseEntity.noContent().build();
 }

 // Get reviews
 @GetMapping("/books/{bookId}/reviews")
 public List<ReviewView> bookReviews(@PathVariable Long bookId) {
  return reviews.findByBookIdOrderByCreatedAtDesc(bookId)
          .stream()
          .map(x -> new ReviewView(
                  x.getId(),
                  x.getUser().getName(),
                  x.getRating(),
                  x.getComment(),
                  x.getCreatedAt().toString()
          ))
          .toList();
 }

 public record ReviewView(
         Long id,
         String name,
         int rating,
         String comment,
         String createdAt
 ) {}

 public record ReviewRequest(int rating, String comment) {}

 // Add review
 @PostMapping("/books/{bookId}/reviews")
 public ResponseEntity<?> addReview(
         @PathVariable Long bookId,
         @RequestBody ReviewRequest r,
         Principal p
 ) {
  if (r.rating() < 1 || r.rating() > 5) {
   return ResponseEntity.badRequest()
           .body(Map.of("message", "Rating must be between 1 and 5."));
  }

  AppUser u = users.findByEmail(p.getName()).orElseThrow();
  Book b = books.findById(bookId).orElseThrow();

  Review saved = reviews.save(
          new Review(u, b, r.rating(), r.comment())
  );

  return ResponseEntity.ok(
          new ReviewView(
                  saved.getId(),
                  u.getName(),
                  saved.getRating(),
                  saved.getComment(),
                  saved.getCreatedAt().toString()
          )
  );
 }
}

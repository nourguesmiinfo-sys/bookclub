
package com.bookclub.controller;

import com.bookclub.entity.BookClubEvent;
import com.bookclub.repository.BookClubEventRepository;
import com.bookclub.repository.BookClubRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/book-clubs")
public class BookClubEventController {

    private final BookClubEventRepository eventRepository;
    private final BookClubRepository bookClubRepository;

    public BookClubEventController(
            BookClubEventRepository eventRepository,
            BookClubRepository bookClubRepository) {
        this.eventRepository = eventRepository;
        this.bookClubRepository = bookClubRepository;
    }

    // Get events for a specific book club
    @GetMapping("/{clubId}/events")
    public ResponseEntity<?> getClubEvents(
            @PathVariable Long clubId) {

        if (!bookClubRepository.existsById(clubId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Book club not found."));
        }

        List<BookClubEvent> events =
                eventRepository.findByBookClubIdOrderByEventDateAsc(
                        clubId);

        return ResponseEntity.ok(
                events.stream()
                        .map(event -> new EventResponse(
                                event.getId(),
                                event.getTitle(),
                                event.getDescription(),
                                event.getEventDate(),
                                event.getLocation()
                        ))
                        .toList()
        );
    }

    public record EventResponse(
            Long id,
            String title,
            String description,
            java.time.LocalDateTime eventDate,
            String location
    ) {}
}

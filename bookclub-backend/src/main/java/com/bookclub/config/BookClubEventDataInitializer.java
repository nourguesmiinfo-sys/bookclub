
package com.bookclub.config;

import com.bookclub.entity.BookClub;
import com.bookclub.entity.BookClubEvent;
import com.bookclub.repository.BookClubEventRepository;
import com.bookclub.repository.BookClubRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class BookClubEventDataInitializer implements CommandLineRunner {

    private final BookClubRepository clubRepository;
    private final BookClubEventRepository eventRepository;

    public BookClubEventDataInitializer(
            BookClubRepository clubRepository,
            BookClubEventRepository eventRepository) {
        this.clubRepository = clubRepository;
        this.eventRepository = eventRepository;
    }

    @Override
    public void run(String... args) {

        addEvent(
                "Fantasy Readers",
                "Fantasy Book Discussion",
                "Join us to discuss our favorite fantasy books and characters.",
                LocalDateTime.of(2026, 12, 25, 16, 0),
                "Online"
        );

        addEvent(
                "Romance Readers",
                "Romance Reading Session",
                "Share your favorite romance books and recommendations.",
                LocalDateTime.of(2026, 12, 26, 17, 0),
                "Online"
        );

        addEvent(
                "Mystery & Thriller",
                "Mystery Night",
                "Discuss mysteries, clues, and unexpected plot twists.",
                LocalDateTime.of(2026, 12, 27, 18, 0),
                "Online"
        );

        addEvent(
                "Classic Literature",
                "Classic Book Discussion",
                "Explore timeless literature and exchange interpretations.",
                LocalDateTime.of(2026, 12, 28, 15, 0),
                "Online"
        );

        addEvent(
                "Personal Development",
                "Personal Growth Reading Meetup",
                "Discuss useful ideas from personal development books.",
                LocalDateTime.of(2026, 12, 29, 16, 0),
                "Online"
        );
    }

    private void addEvent(
            String clubName,
            String title,
            String description,
            LocalDateTime eventDate,
            String location) {

        BookClub club = clubRepository.findAll()
                .stream()
                .filter(c -> c.getName().equals(clubName))
                .findFirst()
                .orElse(null);

        if (club == null) {
            return;
        }

        boolean exists = eventRepository.findAll()
                .stream()
                .anyMatch(e ->
                        e.getTitle().equals(title)
                                && e.getBookClub().getId().equals(club.getId())
                );

        if (!exists) {
            BookClubEvent event = new BookClubEvent();
            event.setBookClub(club);
            event.setTitle(title);
            event.setDescription(description);
            event.setEventDate(eventDate);
            event.setLocation(location);

            eventRepository.save(event);
        }
    }
}

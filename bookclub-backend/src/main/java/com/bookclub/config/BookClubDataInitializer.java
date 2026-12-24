
package com.bookclub.config;

import com.bookclub.entity.BookClub;
import com.bookclub.repository.BookClubRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class BookClubDataInitializer implements CommandLineRunner {

    private final BookClubRepository bookClubRepository;

    public BookClubDataInitializer(BookClubRepository bookClubRepository) {
        this.bookClubRepository = bookClubRepository;
    }

    @Override
    public void run(String... args) {

        createClub(
                "Fantasy Readers",
                "Explore magical worlds, fascinating characters, and fantasy book recommendations.",
                "Fantasy"
        );

        createClub(
                "Romance Readers",
                "Share romance books, favorite characters, and heartfelt stories.",
                "Romance"
        );

        createClub(
                "Mystery & Thriller",
                "Discuss mysteries, clues, suspense, and unexpected plot twists.",
                "Mystery & Thriller"
        );

        createClub(
                "Classic Literature",
                "Discover and discuss timeless literary works and classic authors.",
                "Classics"
        );

        createClub(
                "Personal Development",
                "Share books and ideas about learning, personal growth, and motivation.",
                "Personal Development"
        );
    }

    private void createClub(String name, String description, String category) {

        boolean exists = bookClubRepository.findAll()
                .stream()
                .anyMatch(club -> club.getName().equals(name));

        if (!exists) {
            BookClub club = new BookClub();
            club.setName(name);
            club.setDescription(description);
            club.setCategory(category);

            bookClubRepository.save(club);
        }
    }
}

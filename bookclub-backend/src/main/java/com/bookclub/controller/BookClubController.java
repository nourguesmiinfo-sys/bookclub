
package com.bookclub.controller;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.BookClub;
import com.bookclub.entity.BookClubMember;
import com.bookclub.repository.BookClubMemberRepository;
import com.bookclub.repository.BookClubRepository;
import com.bookclub.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/book-clubs")
public class BookClubController {

    private final BookClubRepository bookClubRepository;
    private final BookClubMemberRepository memberRepository;
    private final UserRepository userRepository;

    public BookClubController(
            BookClubRepository bookClubRepository,
            BookClubMemberRepository memberRepository,
            UserRepository userRepository) {
        this.bookClubRepository = bookClubRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    public record BookClubResponse(
            Long id,
            String name,
            String description,
            String category,
            long memberCount,
            boolean joined
    ) {}

    // Display all book clubs
    @GetMapping
    public ResponseEntity<?> getBookClubs(
            Authentication authentication) {

        AppUser user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found."));

        List<BookClubResponse> clubs =
                bookClubRepository.findAll().stream()
                        .map(club -> new BookClubResponse(
                                club.getId(),
                                club.getName(),
                                club.getDescription(),
                                club.getCategory(),
                                memberRepository.countByBookClubId(
                                        club.getId()),
                                memberRepository
                                        .existsByBookClubIdAndUserId(
                                                club.getId(),
                                                user.getId())
                        ))
                        .toList();

        return ResponseEntity.ok(clubs);
    }

    // Join a book club
    @PostMapping("/{id}/join")
    public ResponseEntity<?> joinBookClub(
            @PathVariable Long id,
            Authentication authentication) {

        BookClub club = bookClubRepository.findById(id)
                .orElse(null);

        if (club == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "message", "Book club not found."));
        }

        AppUser user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found."));

        if (memberRepository.existsByBookClubIdAndUserId(
                id, user.getId())) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message", "You already joined this book club."));
        }

        BookClubMember member = new BookClubMember();
        member.setBookClub(club);
        member.setUser(user);

        memberRepository.save(member);

        return ResponseEntity.ok(Map.of(
                "message", "You joined the book club successfully."));
    }

    // Leave a book club
    @DeleteMapping("/{id}/leave")
    public ResponseEntity<?> leaveBookClub(
            @PathVariable Long id,
            Authentication authentication) {

        AppUser user = userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new RuntimeException("User not found."));

        BookClubMember member = memberRepository
                .findByBookClubIdAndUserId(id, user.getId())
                .orElse(null);

        if (member == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message", "You are not a member of this book club."));
        }

        memberRepository.delete(member);

        return ResponseEntity.ok(Map.of(
                "message", "You left the book club successfully."));
    }
}

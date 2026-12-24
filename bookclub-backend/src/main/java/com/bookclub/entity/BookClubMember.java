
package com.bookclub.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "book_club_members",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"book_club_id", "user_id"}
                )
        }
)
public class BookClubMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_club_id", nullable = false)
    private BookClub bookClub;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    private LocalDateTime joinedAt = LocalDateTime.now();

    public Long getId() {
        return id;
    }

    public BookClub getBookClub() {
        return bookClub;
    }

    public AppUser getUser() {
        return user;
    }

    public LocalDateTime getJoinedAt() {
        return joinedAt;
    }

    public void setBookClub(BookClub bookClub) {
        this.bookClub = bookClub;
    }

    public void setUser(AppUser user) {
        this.user = user;
    }
}

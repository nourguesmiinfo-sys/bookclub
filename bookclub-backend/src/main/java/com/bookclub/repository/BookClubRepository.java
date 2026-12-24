
package com.bookclub.repository;

import com.bookclub.entity.BookClub;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BookClubRepository
        extends JpaRepository<BookClub, Long> {
}

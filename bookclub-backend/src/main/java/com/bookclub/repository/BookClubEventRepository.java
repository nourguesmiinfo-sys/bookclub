
package com.bookclub.repository;

import com.bookclub.entity.BookClubEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookClubEventRepository
        extends JpaRepository<BookClubEvent, Long> {

    List<BookClubEvent> findByBookClubIdOrderByEventDateAsc(
            Long bookClubId
    );
}


package com.bookclub.repository;

import com.bookclub.entity.BookClubMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookClubMemberRepository
        extends JpaRepository<BookClubMember, Long> {

    Optional<BookClubMember> findByBookClubIdAndUserId(
            Long bookClubId,
            Long userId
    );

    List<BookClubMember> findByUserId(Long userId);

    long countByBookClubId(Long bookClubId);

    boolean existsByBookClubIdAndUserId(
            Long bookClubId,
            Long userId
    );
}

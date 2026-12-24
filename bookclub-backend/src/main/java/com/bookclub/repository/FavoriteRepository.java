
package com.bookclub.repository;

import com.bookclub.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    List<Favorite> findByUserId(Long userId);

    boolean existsByUserIdAndBookId(Long userId, Long bookId);

    @Transactional
    void deleteByUserIdAndBookId(Long userId, Long bookId);

    @Transactional
    void deleteByBookId(Long bookId);
}

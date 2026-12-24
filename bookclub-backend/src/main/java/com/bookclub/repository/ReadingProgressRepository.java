package com.bookclub.repository;

import com.bookclub.entity.ReadingProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface ReadingProgressRepository extends JpaRepository<ReadingProgress, Long> {

    Optional<ReadingProgress> findByUserIdAndBookId(Long userId, Long bookId);

    List<ReadingProgress> findByUserId(Long userId);

    @Transactional
    void deleteByBookId(Long bookId);
}
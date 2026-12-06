
package com.bookclub.repository;

import com.bookclub.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {

    List<Book> findByTitleContainingIgnoreCaseOrAuthor_NameContainingIgnoreCase(
            String title,
            String authorName
    );

    boolean existsByTitleIgnoreCase(String title);
    List<Book> findByAuthor_Id(Long authorId);
}

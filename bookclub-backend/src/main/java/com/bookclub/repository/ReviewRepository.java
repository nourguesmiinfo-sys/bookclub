package com.bookclub.repository;
import com.bookclub.entity.Review; import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface ReviewRepository extends JpaRepository<Review,Long> { List<Review> findByBookIdOrderByCreatedAtDesc(Long bookId); }

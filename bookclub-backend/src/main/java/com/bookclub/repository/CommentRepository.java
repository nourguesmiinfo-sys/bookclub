
package com.bookclub.repository;

import com.bookclub.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    @Query("""
        SELECT c FROM Comment c
        JOIN FETCH c.author
        WHERE c.post.id = :postId
        ORDER BY c.createdAt ASC
    """)
    List<Comment> findCommentsByPostId(@Param("postId") Long postId);

    void deleteByPostId(Long postId);
}

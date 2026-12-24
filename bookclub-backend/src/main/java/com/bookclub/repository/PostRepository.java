
package com.bookclub.repository;

import com.bookclub.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import org.springframework.data.repository.query.Param;

public interface PostRepository extends JpaRepository<Post, Long> {

    @Query("SELECT p FROM Post p JOIN FETCH p.author ORDER BY p.createdAt DESC")
    List<Post> findAllByOrderByCreatedAtDesc();

    @Query("""
    SELECT p FROM Post p
    JOIN FETCH p.author
    JOIN FETCH p.community
    WHERE p.community.id = :communityId
    ORDER BY p.createdAt DESC
""")
    List<Post> findByCommunityId(@Param("communityId") Long communityId);
}

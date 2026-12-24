
package com.bookclub.repository;

import com.bookclub.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    @Query("""
        SELECT m FROM Message m
        JOIN FETCH m.sender
        JOIN FETCH m.receiver
        WHERE (m.sender.id = :userId AND m.receiver.id = :otherUserId)
           OR (m.sender.id = :otherUserId AND m.receiver.id = :userId)
        ORDER BY m.sentAt ASC
    """)
    List<Message> findConversation(
            @Param("userId") Long userId,
            @Param("otherUserId") Long otherUserId
    );

    @Query("""
        SELECT m FROM Message m
        JOIN FETCH m.sender
        JOIN FETCH m.receiver
        WHERE m.sender.id = :userId OR m.receiver.id = :userId
        ORDER BY m.sentAt DESC
    """)
    List<Message> findMyMessages(@Param("userId") Long userId);
}

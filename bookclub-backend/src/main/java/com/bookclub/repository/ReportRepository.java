
package com.bookclub.repository;

import com.bookclub.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {

    List<Report> findByPostId(Long postId);

    List<Report> findByCommentId(Long commentId);

    void deleteByPostId(Long postId);

    void deleteByCommentId(Long commentId);
}

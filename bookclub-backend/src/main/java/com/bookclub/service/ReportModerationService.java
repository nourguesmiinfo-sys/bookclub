
package com.bookclub.service;

import com.bookclub.entity.Comment;
import com.bookclub.entity.Post;
import com.bookclub.repository.CommentRepository;
import com.bookclub.repository.PostLikeRepository;
import com.bookclub.repository.PostRepository;
import com.bookclub.repository.ReportRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportModerationService {

    private final ReportRepository reportRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final PostLikeRepository postLikeRepository;

    public ReportModerationService(
            ReportRepository reportRepository,
            PostRepository postRepository,
            CommentRepository commentRepository,
            PostLikeRepository postLikeRepository) {
        this.reportRepository = reportRepository;
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
        this.postLikeRepository = postLikeRepository;
    }

    @Transactional
    public void deleteReportedPost(Long postId) {

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found."));

        // Remove reports attached to comments first.
        var comments = commentRepository.findCommentsByPostId(postId);

        for (Comment comment : comments) {
            reportRepository.deleteByCommentId(comment.getId());
        }

        // Remove reports attached directly to the post.
        reportRepository.deleteByPostId(postId);

        // Remove likes and comments.
        postLikeRepository.deleteByPostId(postId);
        commentRepository.deleteByPostId(postId);

        // Finally, remove the post.
        postRepository.delete(post);
    }

    @Transactional
    public void deleteReportedComment(Long commentId) {

        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found."));

        reportRepository.deleteByCommentId(commentId);

        commentRepository.delete(comment);
    }
}

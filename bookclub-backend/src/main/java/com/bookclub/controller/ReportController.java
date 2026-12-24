
package com.bookclub.controller;

import com.bookclub.entity.Report;
import com.bookclub.entity.AppUser;
import com.bookclub.entity.Post;
import com.bookclub.entity.Comment;

import com.bookclub.repository.ReportRepository;
import com.bookclub.repository.UserRepository;
import com.bookclub.repository.PostRepository;
import com.bookclub.repository.CommentRepository;

import com.bookclub.service.ReportModerationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class ReportController {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final ReportModerationService moderationService;

    public ReportController(
            ReportRepository reportRepository,
            UserRepository userRepository,
            PostRepository postRepository,
            CommentRepository commentRepository,
            ReportModerationService moderationService) {

        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
        this.moderationService = moderationService;
    }

    public record ReportResponse(
            Long id,
            String reason,
            String description,
            String status,
            String createdAt,
            String reporterName,
            String reportedType,
            Long reportedContentId,
            String reportedContent
    ) {}

    public record ReportRequest(
            String reason,
            String description,
            Long postId,
            Long commentId
    ) {}

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<?> getAllReports() {

        List<ReportResponse> reports = reportRepository.findAll()
                .stream()
                .map(this::toReportResponse)
                .toList();

        return ResponseEntity.ok(reports);
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> submitReport(
            @RequestBody ReportRequest request,
            Authentication authentication) {

        if (request.reason() == null || request.reason().isBlank()
                || request.reason().length() > 100) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Reason is required and must not exceed 100 characters."));
        }

        boolean hasPost = request.postId() != null;
        boolean hasComment = request.commentId() != null;

        if (hasPost == hasComment) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Report exactly one post or one comment."));
        }

        AppUser reporter = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Reporter not found."));

        Report report = new Report();
        report.setReason(request.reason().trim());
        report.setDescription(request.description());
        report.setReporter(reporter);
        report.setStatus("PENDING");

        if (hasPost) {
            Post post = postRepository.findById(request.postId())
                    .orElseThrow(() -> new RuntimeException("Post not found."));
            report.setPost(post);
        } else {
            Comment comment = commentRepository.findById(request.commentId())
                    .orElseThrow(() -> new RuntimeException("Comment not found."));
            report.setComment(comment);
        }

        Report savedReport = reportRepository.save(report);

        return ResponseEntity.ok(Map.of(
                "message", "Report submitted successfully.",
                "reportId", savedReport.getId()
        ));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateReportStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        Report report = reportRepository.findById(id).orElse(null);

        if (report == null) {
            return ResponseEntity.notFound().build();
        }

        String status = request.get("status");

        if (status == null || !List.of(
                "PENDING", "REVIEWED", "RESOLVED", "REJECTED"
        ).contains(status.toUpperCase())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid report status."));
        }

        report.setStatus(status.toUpperCase());
        reportRepository.save(report);

        return ResponseEntity.ok(Map.of(
                "message", "Report status updated successfully."
        ));
    }

    @DeleteMapping("/{id}/content")
    public ResponseEntity<?> deleteReportedContent(@PathVariable Long id) {

        Report report = reportRepository.findById(id).orElse(null);

        if (report == null) {
            return ResponseEntity.notFound().build();
        }

        if (report.getPost() != null) {
            moderationService.deleteReportedPost(report.getPost().getId());
        } else if (report.getComment() != null) {
            moderationService.deleteReportedComment(report.getComment().getId());
        } else {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Reported content is unavailable."));
        }

        return ResponseEntity.ok(Map.of(
                "message", "Reported content deleted successfully."
        ));
    }

    private ReportResponse toReportResponse(Report report) {

        String reportedType;
        Long contentId;
        String content;

        if (report.getPost() != null) {
            reportedType = "POST";
            contentId = report.getPost().getId();
            content = report.getPost().getContent();

        } else if (report.getComment() != null) {
            reportedType = "COMMENT";
            contentId = report.getComment().getId();
            content = report.getComment().getContent();

        } else {
            reportedType = "UNKNOWN";
            contentId = null;
            content = "Content unavailable";
        }

        return new ReportResponse(
                report.getId(),
                report.getReason(),
                report.getDescription(),
                report.getStatus(),
                report.getCreatedAt().toString(),
                report.getReporter().getName(),
                reportedType,
                contentId,
                content
        );
    }
}

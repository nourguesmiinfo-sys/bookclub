
package com.bookclub.controller;

import com.bookclub.entity.Report;
import com.bookclub.repository.ReportRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class ReportController {

    private final ReportRepository reportRepository;

    public ReportController(ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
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

    @GetMapping
    public ResponseEntity<?> getAllReports() {

        List<ReportResponse> reports = reportRepository.findAll()
                .stream()
                .map(this::toReportResponse)
                .toList();

        return ResponseEntity.ok(reports);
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

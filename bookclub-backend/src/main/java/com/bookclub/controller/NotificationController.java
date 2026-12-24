
package com.bookclub.controller;

import com.bookclub.entity.Notification;
import com.bookclub.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getMyNotifications(
            Authentication authentication) {

        List<Map<String, Object>> notifications =
                notificationService.getMyNotifications(authentication.getName())
                        .stream()
                        .map(this::toMap)
                        .toList();

        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/unread")
    public ResponseEntity<List<Map<String, Object>>> getUnreadNotifications(
            Authentication authentication) {

        List<Map<String, Object>> notifications =
                notificationService.getUnreadNotifications(authentication.getName())
                        .stream()
                        .map(this::toMap)
                        .toList();

        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/unread/count")
    public ResponseEntity<Map<String, Long>> countUnread(
            Authentication authentication) {

        return ResponseEntity.ok(Map.of(
                "count", notificationService.countUnread(authentication.getName())
        ));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(
            @PathVariable Long id,
            Authentication authentication) {

        notificationService.markAsRead(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(
            Authentication authentication) {

        notificationService.markAllAsRead(authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotification(
            @PathVariable Long id,
            Authentication authentication) {

        notificationService.deleteNotification(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> toMap(Notification notification) {
        return Map.of(
                "id", notification.getId(),
                "actorName", notification.getActor() != null
                        ? notification.getActor().getName() : "BOOK CLUB",
                "type", notification.getType() != null
                        ? notification.getType() : "",
                "message", notification.getMessage() != null
                        ? notification.getMessage() : "",
                "link", notification.getLink() != null
                        ? notification.getLink() : "",
                "read", notification.isRead(),
                "createdAt", notification.getCreatedAt()
        );
    }
}

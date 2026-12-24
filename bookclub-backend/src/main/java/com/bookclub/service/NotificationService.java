
package com.bookclub.service;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.Notification;
import com.bookclub.repository.UserRepository;
import com.bookclub.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<Notification> getMyNotifications(String email) {
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Notification> notifications =
                notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId());

        // Initialize sender information while the session is open
        notifications.forEach(notification -> {
            if (notification.getActor() != null) {
                notification.getActor().getName();
            }
        });

        return notifications;
    }

    @Transactional(readOnly = true)
    public List<Notification> getUnreadNotifications(String email) {
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Notification> notifications =
                notificationRepository.findByRecipientIdAndReadFalseOrderByCreatedAtDesc(
                        user.getId()
                );

        notifications.forEach(notification -> {
            if (notification.getActor() != null) {
                notification.getActor().getName();
            }
        });

        return notifications;
    }

    @Transactional
    public void markAsRead(Long notificationId, String email) {
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        if (!notification.getRecipient().getId().equals(user.getId())) {
            throw new RuntimeException("You cannot access this notification");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(String email) {
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Notification> notifications =
                notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId());

        notifications.forEach(notification -> notification.setRead(true));

        notificationRepository.saveAll(notifications);
    }

    public long countUnread(String email) {
        return getUnreadNotifications(email).size();
    }
    @Transactional
    public void deleteNotification(Long notificationId, String email) {
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        notificationRepository.deleteByIdAndRecipientId(
                notificationId,
                user.getId()
        );
    }
}


package com.bookclub.service;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.Message;
import com.bookclub.entity.Notification;
import com.bookclub.repository.MessageRepository;
import com.bookclub.repository.UserRepository;
import com.bookclub.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public MessageService(
            MessageRepository messageRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository
    ) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public Message sendMessage(String senderEmail, Long receiverId, String content) {

        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Message cannot be empty.");
        }

        if (content.length() > 2000) {
            throw new IllegalArgumentException("Message is too long.");
        }

        AppUser sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new RuntimeException("Sender not found."));

        AppUser receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found."));

        if (sender.getId().equals(receiver.getId())) {
            throw new IllegalArgumentException("You cannot message yourself.");
        }

        if (sender.isBlocked()
                || !sender.isActive()
                || receiver.isBlocked()
                || !receiver.isActive()) {
            throw new IllegalArgumentException("Messaging is unavailable for this account.");
        }

        Message message = new Message();
        message.setSender(sender);
        message.setReceiver(receiver);
        message.setContent(content.trim());

        Message savedMessage = messageRepository.save(message);

        // Create a notification for the receiver
        Notification notification = new Notification();
        notification.setRecipient(receiver);
        notification.setActor(sender);
        notification.setType("MESSAGE");
        notification.setMessage(sender.getName() + " sent you a new message.");
        notification.setLink("/messages/" + sender.getId());
        notification.setRead(false);

        notificationRepository.save(notification);

        return savedMessage;
    }

    @Transactional(readOnly = true)
    public List<Message> getConversation(String currentUserEmail, Long otherUserId) {

        AppUser currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("User not found."));

        return messageRepository.findConversation(
                currentUser.getId(),
                otherUserId
        );
    }

    @Transactional(readOnly = true)
    public List<Message> getMyMessages(String userEmail) {

        AppUser user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found."));

        return messageRepository.findMyMessages(user.getId());
    }
}

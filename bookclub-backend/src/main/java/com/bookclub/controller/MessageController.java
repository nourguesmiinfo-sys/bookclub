
package com.bookclub.controller;

import com.bookclub.entity.Message;
import com.bookclub.service.MessageService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @PostMapping("/{receiverId}")
    public MessageResponse sendMessage(
            @PathVariable Long receiverId,
            @RequestBody SendMessageRequest request,
            Authentication authentication
    ) {
        try {
            Message message = messageService.sendMessage(
                    authentication.getName(),
                    receiverId,
                    request.content()
            );
            return toResponse(message);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, e.getMessage());
        }
    }

    @GetMapping("/conversation/{otherUserId}")
    public List<MessageResponse> getConversation(
            @PathVariable Long otherUserId,
            Authentication authentication
    ) {
        return messageService.getConversation(authentication.getName(), otherUserId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/my-messages")
    public List<MessageResponse> getMyMessages(Authentication authentication) {
        return messageService.getMyMessages(authentication.getName())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private MessageResponse toResponse(Message message) {
        return new MessageResponse(
                message.getId(),
                message.getSender().getId(),
                message.getSender().getName(),
                message.getSender().getAvatarUrl(),
                message.getReceiver().getId(),
                message.getReceiver().getName(),
                message.getReceiver().getAvatarUrl(),
                message.getContent(),
                message.getSentAt()
        );
    }

    public record SendMessageRequest(String content) {}

    public record MessageResponse(
            Long id,
            Long senderId,
            String senderName,
            String senderAvatarUrl,
            Long receiverId,
            String receiverName,
            String receiverAvatarUrl,
            String content,
            LocalDateTime sentAt
    ) {}
}

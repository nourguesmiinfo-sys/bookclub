
package com.bookclub.controller;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.UserRole;
import com.bookclub.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/management")
public class AdminManagementController {

    private final UserRepository users;

    public AdminManagementController(UserRepository users) {
        this.users = users;
    }

    // Get all administrator accounts
    @GetMapping
    public ResponseEntity<?> getAdministrators() {

        List<Map<String, Object>> admins = users.findAll()
                .stream()
                .filter(user -> user.getRole() == UserRole.ADMIN)
                .map(user -> Map.<String, Object>of(
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail(),
                        "active", user.isActive(),
                        "blocked", user.isBlocked(),
                        "createdAt", user.getCreatedAt()
                ))
                .toList();

        return ResponseEntity.ok(admins);
    }

    // Promote a user to administrator

    @PutMapping("/{id}/promote")
    public ResponseEntity<?> promoteUser(@PathVariable Long id) {

        AppUser user = users.findById(id).orElse(null);

        if (user == null) {
            return ResponseEntity.status(404)
                    .body(Map.of("message", "User not found."));
        }

        if (user.isBlocked() || !user.isActive()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Cannot promote a blocked or inactive user."));
        }

        if (user.getRole() == UserRole.ADMIN) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "User is already an administrator."));
        }

        user.setRole(UserRole.ADMIN);
        users.save(user);

        return ResponseEntity.ok(
                Map.of("message", "User promoted to administrator.")
        );
    }


    // Revoke administrator access
    @PutMapping("/{id}/revoke")
    public ResponseEntity<?> revokeAdmin(
            @PathVariable Long id,
            Authentication authentication) {

        AppUser user = users.findById(id).orElse(null);

        if (user == null) {
            return ResponseEntity.status(404)
                    .body(Map.of("message", "User not found."));
        }

        if (user.getRole() != UserRole.ADMIN) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "User is not an administrator."));
        }

        if (user.getEmail().equalsIgnoreCase(authentication.getName())) {
            return ResponseEntity.status(403)
                    .body(Map.of("message", "You cannot revoke your own access."));
        }

        long adminCount = users.findAll().stream()
                .filter(u -> u.getRole() == UserRole.ADMIN)
                .count();

        if (adminCount <= 1) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Cannot revoke the last administrator."));
        }

        user.setRole(UserRole.READER);
        users.save(user);

        return ResponseEntity.ok(
                Map.of("message", "Administrator access revoked.")
        );
    }


}

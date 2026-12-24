package com.bookclub.controller;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.UserRole;
import com.bookclub.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository users;

    public UserController(UserRepository users) {
        this.users = users;
    }

    // Consulter la liste des utilisateurs
    @GetMapping
    public ResponseEntity<?> getAllUsers() {

        List<Map<String, Object>> result = users.findAll()
                .stream()
                .map(user -> Map.<String, Object>of(
                        "id", user.getId(),
                        "name", user.getName(),
                        "avatarUrl", user.getAvatarUrl() == null ? "" : user.getAvatarUrl(),
                        "email", user.getEmail(),
                        "role", user.getRole(),
                        "createdAt", user.getCreatedAt(),
                        "blocked", user.isBlocked(),
                        "active", user.isActive()
                ))
                .toList();

        return ResponseEntity.ok(result);
    }

    // Bloquer un utilisateur
    @PutMapping("/{id}/block")
    public ResponseEntity<?> blockUser(
            @PathVariable Long id,
            Authentication authentication) {

        AppUser user = users.findById(id).orElse(null);

        if (user == null) {
            return notFound();
        }

        if (isProtected(user, authentication)) {
            return forbidden();
        }

        user.setBlocked(true);
        users.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "User blocked successfully.",
                "blocked", true
        ));
    }

    // Débloquer un utilisateur
    @PutMapping("/{id}/unblock")
    public ResponseEntity<?> unblockUser(
            @PathVariable Long id,
            Authentication authentication) {

        AppUser user = users.findById(id).orElse(null);

        if (user == null) {
            return notFound();
        }

        if (isProtected(user, authentication)) {
            return forbidden();
        }

        user.setBlocked(false);
        users.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "User unblocked successfully.",
                "blocked", false
        ));
    }

    // Désactiver un compte
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<?> deactivateUser(
            @PathVariable Long id,
            Authentication authentication) {

        AppUser user = users.findById(id).orElse(null);

        if (user == null) {
            return notFound();
        }

        if (isProtected(user, authentication)) {
            return forbidden();
        }

        user.setActive(false);
        users.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "User deactivated successfully.",
                "active", false
        ));
    }

    // Réactiver un compte
    @PutMapping("/{id}/activate")
    public ResponseEntity<?> activateUser(
            @PathVariable Long id,
            Authentication authentication) {

        AppUser user = users.findById(id).orElse(null);

        if (user == null) {
            return notFound();
        }

        if (isProtected(user, authentication)) {
            return forbidden();
        }

        user.setActive(true);
        users.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "User activated successfully.",
                "active", true
        ));
    }

    // Supprimer un utilisateur
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id,
            Authentication authentication) {

        AppUser user = users.findById(id).orElse(null);

        if (user == null) {
            return notFound();
        }

        if (isProtected(user, authentication)) {
            return forbidden();
        }

        users.delete(user);

        return ResponseEntity.ok(Map.of(
                "message", "User deleted successfully."
        ));
    }

    // Protéger les comptes administrateurs et le compte connecté
    private boolean isProtected(
            AppUser user,
            Authentication authentication) {

        return user.getRole() == UserRole.ADMIN
                || user.getEmail().equalsIgnoreCase(authentication.getName());
    }

    private ResponseEntity<?> notFound() {
        return ResponseEntity.status(404)
                .body(Map.of("message", "User not found."));
    }

    private ResponseEntity<?> forbidden() {
        return ResponseEntity.status(403)
                .body(Map.of(
                        "message",
                        "You cannot modify your own account or an administrator account."
                ));
    }
}
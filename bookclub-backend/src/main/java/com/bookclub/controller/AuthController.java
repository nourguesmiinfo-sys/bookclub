
package com.bookclub.controller;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.UserRole;
import com.bookclub.repository.UserRepository;
import com.bookclub.security.JwtService;
import com.bookclub.service.PlatformSettingsService;

import jakarta.validation.constraints.*;

import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

 private final UserRepository users;
 private final PasswordEncoder encoder;
 private final JwtService jwt;
 private final PlatformSettingsService settingsService;

 public AuthController(
         UserRepository u,
         PasswordEncoder e,
         JwtService j,
         PlatformSettingsService settingsService) {

  users = u;
  encoder = e;
  jwt = j;
  this.settingsService = settingsService;
 }

 public record RegisterRequest(
         @NotBlank String name,
         @Email @NotBlank String email,
         @Size(min = 8) String password,
         UserRole role,
         String avatarUrl
 ) {}

 public record LoginRequest(
         @Email String email,
         String password
 ) {}

 public record AuthResponse(
         String token,
         Long id,
         String name,
         String email,
         UserRole role,
         String avatarUrl
 ) {}

 @PostMapping("/register")
 public ResponseEntity<?> register(@RequestBody RegisterRequest r) {
  if (!settingsService.getSettings().isAllowRegistrations()) {
   return ResponseEntity.status(HttpStatus.FORBIDDEN)
           .body(Map.of("message",
                   "New registrations are currently disabled."));
  }

  if (users.findByEmail(r.email().toLowerCase().trim()).isPresent()) {
   return ResponseEntity.badRequest()
           .body(Map.of("message", "This email is already registered."));
  }

  if (r.role() == UserRole.ADMIN) {
   return ResponseEntity.status(HttpStatus.FORBIDDEN)
           .body(Map.of("message", "You cannot register as an administrator."));
  }

  AppUser u = new AppUser();

  u.setName(r.name().trim());
  u.setEmail(r.email().toLowerCase().trim());
  u.setPassword(encoder.encode(r.password()));
  u.setRole(r.role() != null ? r.role() : UserRole.READER);
  u.setAvatarUrl(r.avatarUrl());

  users.save(u);

  return ResponseEntity.ok(response(u));
 }

 @PostMapping("/login")
 public ResponseEntity<?> login(@RequestBody LoginRequest r) {

  AppUser u = users.findByEmail(r.email().toLowerCase().trim())
          .orElse(null);

  if (u == null || !encoder.matches(r.password(), u.getPassword())) {
   return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
           .body(Map.of("message", "Email or password is incorrect."));
  }

  if (u.isBlocked()) {
   return ResponseEntity.status(HttpStatus.FORBIDDEN)
           .body(Map.of("message", "Your account has been blocked."));
  }

  if (!u.isActive()) {
   return ResponseEntity.status(HttpStatus.FORBIDDEN)
           .body(Map.of("message", "Your account has been deactivated."));
  }

  return ResponseEntity.ok(response(u));
 }

 private AuthResponse response(AppUser u) {
  return new AuthResponse(
          jwt.generate(u.getEmail()),
          u.getId(),
          u.getName(),
          u.getEmail(),
          u.getRole(),
          u.getAvatarUrl()
  );
 }
}

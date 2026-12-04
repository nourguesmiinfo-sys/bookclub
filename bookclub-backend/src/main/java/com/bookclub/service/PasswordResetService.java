package com.bookclub.service;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.PasswordResetToken;
import com.bookclub.repository.PasswordResetTokenRepository;
import com.bookclub.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

@Service
public class PasswordResetService {

    private final UserRepository users;
    private final PasswordResetTokenRepository tokens;
    private final PasswordEncoder encoder;
    private final EmailService emailService;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public PasswordResetService(
            UserRepository users,
            PasswordResetTokenRepository tokens,
            PasswordEncoder encoder,
            EmailService emailService) {
        this.users = users;
        this.tokens = tokens;
        this.encoder = encoder;
        this.emailService = emailService;
    }

    @Transactional
    public void requestReset(String email) {

        users.findByEmail(email.trim().toLowerCase()).ifPresent(user -> {

            tokens.deleteByUserId(user.getId());

            try {
                byte[] randomBytes = new byte[32];
                new SecureRandom().nextBytes(randomBytes);

                String token = Base64.getUrlEncoder()
                        .withoutPadding()
                        .encodeToString(randomBytes);

                String tokenHash = hashToken(token);

                PasswordResetToken resetToken = new PasswordResetToken();
                resetToken.setUser(user);
                resetToken.setTokenHash(tokenHash);
                resetToken.setExpiryDate(LocalDateTime.now().plusMinutes(15));

                tokens.save(resetToken);

                String link = frontendUrl + "/reset-password?token=" + token;

                emailService.sendEmail(
                        user.getEmail(),
                        "BOOK CLUB - Password Reset",
                        "Hello " + user.getName() + ",\n\n"
                                + "You requested to reset your BOOK CLUB password.\n\n"
                                + "Click this link to choose a new password:\n"
                                + link + "\n\n"
                                + "This link expires in 15 minutes.\n"
                                + "If you did not request this, you can ignore this email."
                );

            } catch (Exception e) {
                throw new IllegalStateException(
                        "Unable to process password reset.", e);
            }
        });
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {

        String tokenHash = hashToken(token);

        PasswordResetToken resetToken = tokens.findByTokenHash(tokenHash)
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid or expired reset link."));

        if (resetToken.isUsed()
                || resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Invalid or expired reset link.");
        }

        AppUser user = resetToken.getUser();
        user.setPassword(encoder.encode(newPassword));
        users.save(user);

        resetToken.setUsed(true);
        tokens.save(resetToken);

        tokens.deleteByUserId(user.getId());
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8));

            return Base64.getEncoder().encodeToString(hash);

        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm is unavailable.", e);
        }
    }
}
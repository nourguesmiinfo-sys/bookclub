package com.bookclub.controller;

import com.bookclub.entity.PlatformSettings;
import com.bookclub.service.PlatformSettingsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/settings")
public class PlatformSettingsController {

    private final PlatformSettingsService service;

    public PlatformSettingsController(PlatformSettingsService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<PlatformSettings> getSettings() {
        return ResponseEntity.ok(service.getSettings());
    }

    @PutMapping
    public ResponseEntity<?> updateSettings(
            @RequestBody PlatformSettings updated) {

        if (updated.getPlatformName() == null ||
                updated.getPlatformName().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Platform name is required."));
        }

        updated.setPlatformName(updated.getPlatformName().trim());

        if (updated.getDescription() != null) {
            updated.setDescription(updated.getDescription().trim());
        }

        return ResponseEntity.ok(service.updateSettings(updated));
    }
}
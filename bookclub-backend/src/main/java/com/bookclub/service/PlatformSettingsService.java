package com.bookclub.service;

import com.bookclub.entity.PlatformSettings;
import com.bookclub.repository.PlatformSettingsRepository;
import org.springframework.stereotype.Service;

@Service
public class PlatformSettingsService {

    private final PlatformSettingsRepository repository;

    public PlatformSettingsService(PlatformSettingsRepository repository) {
        this.repository = repository;
    }

    public PlatformSettings getSettings() {
        return repository.findFirstByOrderByIdAsc()
                .orElseGet(() -> repository.save(new PlatformSettings()));
    }

    public PlatformSettings updateSettings(PlatformSettings updated) {
        PlatformSettings settings = getSettings();

        settings.setPlatformName(updated.getPlatformName());
        settings.setDescription(updated.getDescription());
        settings.setAllowRegistrations(updated.isAllowRegistrations());

        return repository.save(settings);
    }
}
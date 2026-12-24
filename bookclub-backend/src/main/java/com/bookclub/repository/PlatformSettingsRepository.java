package com.bookclub.repository;

import com.bookclub.entity.PlatformSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PlatformSettingsRepository
        extends JpaRepository<PlatformSettings, Long> {

    Optional<PlatformSettings> findFirstByOrderByIdAsc();
}
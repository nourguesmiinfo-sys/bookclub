
package com.bookclub.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "platform_settings")
public class PlatformSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String platformName = "Book Club";

    @Column(length = 1000)
    private String description = "A community for book lovers.";

    @Column(nullable = false)
    private boolean allowRegistrations = true;

    public Long getId() {
        return id;
    }

    public String getPlatformName() {
        return platformName;
    }

    public void setPlatformName(String platformName) {
        this.platformName = platformName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public boolean isAllowRegistrations() {
        return allowRegistrations;
    }

    public void setAllowRegistrations(boolean allowRegistrations) {
        this.allowRegistrations = allowRegistrations;
    }
}

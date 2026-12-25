
package com.bookclub.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "community_members",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"community_id", "user_id"}
                )
        }
)
public class CommunityMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "community_id", nullable = false)
    private Community community;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    private LocalDateTime joinedAt = LocalDateTime.now();

    public CommunityMember() {
    }

    public Long getId() {
        return id;
    }

    public Community getCommunity() {
        return community;
    }

    public AppUser getUser() {
        return user;
    }

    public LocalDateTime getJoinedAt() {
        return joinedAt;
    }

    public void setCommunity(Community community) {
        this.community = community;
    }

    public void setUser(AppUser user) {
        this.user = user;
    }
}


package com.bookclub.repository;

import com.bookclub.entity.CommunityMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CommunityMemberRepository
        extends JpaRepository<CommunityMember, Long> {

    Optional<CommunityMember> findByCommunityIdAndUserId(
            Long communityId,
            Long userId
    );

    List<CommunityMember> findByUserId(Long userId);

    long countByCommunityId(Long communityId);
}

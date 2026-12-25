
package com.bookclub.controller;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.Community;
import com.bookclub.entity.CommunityMember;
import com.bookclub.repository.CommunityMemberRepository;
import com.bookclub.repository.CommunityRepository;
import com.bookclub.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/communities")
public class CommunityController {

    private final CommunityRepository communityRepository;
    private final CommunityMemberRepository memberRepository;
    private final UserRepository userRepository;

    public CommunityController(
            CommunityRepository communityRepository,
            CommunityMemberRepository memberRepository,
            UserRepository userRepository) {
        this.communityRepository = communityRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    public record CommunityResponse(
            Long id,
            String name,
            String description,
            String category,
            String imageUrl,
            long memberCount,
            boolean joined
    ) {}

    @GetMapping
    public ResponseEntity<?> getCommunities(Authentication authentication) {

        AppUser user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found."));

        List<CommunityResponse> communities =
                communityRepository.findAll().stream()
                        .map(community -> new CommunityResponse(
                                community.getId(),
                                community.getName(),
                                community.getDescription(),
                                community.getCategory(),
                                community.getImageUrl(),
                                memberRepository.countByCommunityId(community.getId()),
                                memberRepository.findByCommunityIdAndUserId(
                                        community.getId(), user.getId()
                                ).isPresent()
                        ))
                        .toList();

        return ResponseEntity.ok(communities);
    }


    @PostMapping("/{id}/join")
    public ResponseEntity<?> joinCommunity(
            @PathVariable Long id,
            Authentication authentication) {

        Community community = communityRepository.findById(id).orElse(null);

        if (community == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Community not found."));
        }

        AppUser user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found."));

        if (memberRepository.findByCommunityIdAndUserId(id, user.getId()).isPresent()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "You already joined this community."));
        }

        CommunityMember member = new CommunityMember();
        member.setCommunity(community);
        member.setUser(user);
        memberRepository.save(member);

        return ResponseEntity.ok(Map.of("message", "You joined the community successfully."));
    }

    @DeleteMapping("/{id}/leave")
    public ResponseEntity<?> leaveCommunity(
            @PathVariable Long id,
            Authentication authentication) {

        AppUser user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found."));

        CommunityMember member = memberRepository
                .findByCommunityIdAndUserId(id, user.getId())
                .orElse(null);

        if (member == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "You are not a member of this community."));
        }

        memberRepository.delete(member);

        return ResponseEntity.ok(Map.of("message", "You left the community successfully."));
    }
}


package com.bookclub.service;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.Community;
import com.bookclub.entity.Post;
import com.bookclub.repository.PostRepository;
import com.bookclub.repository.UserRepository;
import com.bookclub.repository.CommunityRepository;
import com.bookclub.repository.CommunityMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PostService {

    private final PostRepository posts;
    private final UserRepository users;
    private final CommunityRepository communities;
    private final CommunityMemberRepository members;

    public PostService(
            PostRepository posts,
            UserRepository users,
            CommunityRepository communities,
            CommunityMemberRepository members
    ) {
        this.posts = posts;
        this.users = users;
        this.communities = communities;
        this.members = members;
    }

    private void validateContent(String content) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException(
                    "Post content cannot be empty."
            );
        }

        if (content.length() > 2000) {
            throw new IllegalArgumentException(
                    "Post cannot exceed 2000 characters."
            );
        }
    }

    @Transactional(readOnly = true)
    public List<Post> getAllPosts() {
        return posts.findAllByOrderByCreatedAtDesc();
    }

    // GENERAL DISCUSSIONS
    @Transactional
    public Post createPost(String email, String content) {
        validateContent(content);

        AppUser author = users.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found."));

        Post post = new Post();
        post.setContent(content.trim());
        post.setAuthor(author);

        return posts.save(post);
    }

    // COMMUNITY DISCUSSIONS
    @Transactional(readOnly = true)
    public List<Post> getCommunityPosts(Long communityId, String email) {
        Community community = communities.findById(communityId)
                .orElseThrow(() ->
                        new RuntimeException("Community not found."));

        AppUser user = users.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found."));

        boolean isMember = members
                .findByCommunityIdAndUserId(communityId, user.getId())
                .isPresent();

        if (!isMember) {
            throw new SecurityException(
                    "Join this community to view its discussions."
            );
        }

        return posts.findByCommunityId(community.getId());
    }

    @Transactional
    public Post createCommunityPost(
            Long communityId,
            String email,
            String content
    ) {
        validateContent(content);

        Community community = communities.findById(communityId)
                .orElseThrow(() ->
                        new RuntimeException("Community not found."));

        AppUser author = users.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found."));

        boolean isMember = members
                .findByCommunityIdAndUserId(communityId, author.getId())
                .isPresent();

        if (!isMember) {
            throw new SecurityException(
                    "You must join this community before publishing."
            );
        }

        Post post = new Post();
        post.setContent(content.trim());
        post.setAuthor(author);
        post.setCommunity(community);

        return posts.save(post);
    }

    @Transactional
    public void deletePost(Long postId, String email) {
        Post post = posts.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found."));

        if (!post.getAuthor().getEmail().equals(email)) {
            throw new SecurityException(
                    "You can only delete your own posts."
            );
        }

        posts.delete(post);
    }

    @Transactional
    public Post updatePost(Long postId, String email, String content) {
        validateContent(content);

        Post post = posts.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found."));

        if (!post.getAuthor().getEmail().equals(email)) {
            throw new SecurityException(
                    "You can only edit your own posts."
            );
        }

        post.setContent(content.trim());

        return posts.save(post);
    }
}

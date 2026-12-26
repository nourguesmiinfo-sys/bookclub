package com.bookclub.service;

import com.bookclub.entity.AppUser;
import com.bookclub.entity.Post;
import com.bookclub.entity.PostLike;
import com.bookclub.repository.PostLikeRepository;
import com.bookclub.repository.PostRepository;
import com.bookclub.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PostLikeService {

    private final PostLikeRepository postLikeRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;

    public PostLikeService(
            PostLikeRepository postLikeRepository,
            PostRepository postRepository,
            UserRepository userRepository) {
        this.postLikeRepository = postLikeRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void likePost(Long postId, String email) {

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean alreadyLiked = postLikeRepository
                .existsByPostIdAndUserId(postId, user.getId());

        if (!alreadyLiked) {
            PostLike like = new PostLike();
            like.setPost(post);
            like.setUser(user);
            postLikeRepository.save(like);
        }
    }

    @Transactional
    public void unlikePost(Long postId, String email) {

        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PostLike like = postLikeRepository
                .findByPostIdAndUserId(postId, user.getId())
                .orElseThrow(() -> new RuntimeException("Like not found"));

        postLikeRepository.delete(like);
    }

    @Transactional(readOnly = true)
    public long countLikes(Long postId) {
        if (!postRepository.existsById(postId)) {
            throw new RuntimeException("Post not found");
        }

        return postLikeRepository.countByPostId(postId);
    }

    @Transactional(readOnly = true)
    public boolean hasUserLiked(Long postId, String email) {

        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return postLikeRepository.existsByPostIdAndUserId(
                postId, user.getId());
    }
}
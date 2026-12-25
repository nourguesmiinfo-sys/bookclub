
package com.bookclub;

import com.bookclub.entity.Community;
import com.bookclub.repository.CommunityRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class CommunityDataInitializer implements CommandLineRunner {

    private final CommunityRepository communityRepository;

    public CommunityDataInitializer(CommunityRepository communityRepository) {
        this.communityRepository = communityRepository;
    }

    @Override
    public void run(String... args) {

        createCommunity(
                "Fantasy Readers",
                "Discover magical worlds, legendary characters and unforgettable adventures.",
                "Fantasy",
                "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800"
        );

        createCommunity(
                "Romance Lovers",
                "Share your favorite love stories and discover romantic books.",
                "Romance",
                "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800"
        );

        createCommunity(
                "Mystery & Thriller",
                "Discuss mysteries, investigations and exciting plot twists.",
                "Mystery",
                "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800"
        );

        createCommunity(
                "Classic Literature",
                "Explore timeless literary works and discuss famous authors.",
                "Classics",
                "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800"
        );

        createCommunity(
                "Personal Development",
                "Exchange ideas about motivation, learning and personal growth.",
                "Development",
                "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800"
        );
    }

    private void createCommunity(
            String name,
            String description,
            String category,
            String imageUrl) {

        Community community = communityRepository.findAll()
                .stream()
                .filter(c -> c.getName().equals(name))
                .findFirst()
                .orElseGet(Community::new);

        community.setName(name);
        community.setDescription(description);
        community.setCategory(category);
        community.setImageUrl(imageUrl);

        communityRepository.save(community);
    }
}

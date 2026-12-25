
package com.bookclub.repository;

import com.bookclub.entity.Community;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface CommunityRepository
        extends JpaRepository<Community, Long> {
    boolean existsByName(String name);
}

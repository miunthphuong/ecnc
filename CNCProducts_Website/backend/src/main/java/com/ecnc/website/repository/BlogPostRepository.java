package com.ecnc.website.repository;

import com.ecnc.website.entity.BlogPost;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BlogPostRepository extends JpaRepository<BlogPost, Long> {
    Optional<BlogPost> findBySlug(String slug);
    boolean existsBySlug(String slug);
    long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant from, Instant to);

    @Query("select post.createdAt from BlogPost post where post.createdAt >= :from and post.createdAt < :to order by post.createdAt asc")
    List<Instant> findCreatedAtByDateRange(@Param("from") Instant from, @Param("to") Instant to);
}

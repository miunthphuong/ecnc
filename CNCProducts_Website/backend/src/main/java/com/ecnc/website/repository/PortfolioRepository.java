package com.ecnc.website.repository;

import com.ecnc.website.entity.Portfolio;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {
    Optional<Portfolio> findBySlug(String slug);
    boolean existsBySlug(String slug);
    long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant from, Instant to);

    @Query("select portfolio.createdAt from Portfolio portfolio where portfolio.createdAt >= :from and portfolio.createdAt < :to order by portfolio.createdAt asc")
    List<Instant> findCreatedAtByDateRange(@Param("from") Instant from, @Param("to") Instant to);
}

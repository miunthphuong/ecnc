package com.ecnc.website.repository;

import com.ecnc.website.entity.NavigationSection;
import java.time.Instant;
import com.ecnc.website.entity.Page;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PageRepository extends JpaRepository<Page, Long> {
    Optional<Page> findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<Page> findAllByNavigationSectionAndShowInNavigationTrueOrderByNavigationOrderAscTitleAsc(NavigationSection navigationSection);
    long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant from, Instant to);
}

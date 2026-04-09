package com.ecnc.website.repository;

import com.ecnc.website.entity.ServiceEntity;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceRepository extends JpaRepository<ServiceEntity, Long> {
    Optional<ServiceEntity> findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<ServiceEntity> findAllByShowInNavigationTrueOrderByNavigationOrderAscTitleAsc();
    long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant from, Instant to);
}

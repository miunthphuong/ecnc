package com.ecnc.website.repository;

import com.ecnc.website.entity.Client;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ClientRepository extends JpaRepository<Client, Long> {
    Optional<Client> findBySlug(String slug);
    boolean existsBySlug(String slug);
    long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant from, Instant to);

    @Query("select client.createdAt from Client client where client.createdAt >= :from and client.createdAt < :to order by client.createdAt asc")
    List<Instant> findCreatedAtByDateRange(@Param("from") Instant from, @Param("to") Instant to);
}

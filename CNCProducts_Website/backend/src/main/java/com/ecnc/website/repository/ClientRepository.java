package com.ecnc.website.repository;

import com.ecnc.website.entity.Client;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepository extends JpaRepository<Client, Long> {
    Optional<Client> findBySlug(String slug);
    boolean existsBySlug(String slug);
}

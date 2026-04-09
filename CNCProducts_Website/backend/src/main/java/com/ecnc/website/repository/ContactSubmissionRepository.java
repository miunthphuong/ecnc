package com.ecnc.website.repository;

import com.ecnc.website.entity.ContactSubmission;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ContactSubmissionRepository extends JpaRepository<ContactSubmission, Long>, JpaSpecificationExecutor<ContactSubmission> {
    Page<ContactSubmission> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant from, Instant to);

    @Query("select submission.createdAt from ContactSubmission submission where submission.createdAt >= :from and submission.createdAt < :to order by submission.createdAt asc")
    List<Instant> findCreatedAtByDateRange(@Param("from") Instant from, @Param("to") Instant to);
}

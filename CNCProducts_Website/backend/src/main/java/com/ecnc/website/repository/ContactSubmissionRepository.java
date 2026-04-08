package com.ecnc.website.repository;

import com.ecnc.website.entity.ContactSubmission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ContactSubmissionRepository extends JpaRepository<ContactSubmission, Long>, JpaSpecificationExecutor<ContactSubmission> {
    Page<ContactSubmission> findAllByOrderByCreatedAtDesc(Pageable pageable);
}

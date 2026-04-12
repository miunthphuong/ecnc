package com.ecnc.website.repository;

import com.ecnc.website.entity.EmailDispatchLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmailDispatchLogRepository extends JpaRepository<EmailDispatchLog, Long> {
    Page<EmailDispatchLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<EmailDispatchLog> findByTypeAndRecipientOrderByCreatedAtDesc(String type, String recipient, Pageable pageable);
}
package com.ecnc.website.repository;

import com.ecnc.website.entity.QA;
import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QARepository extends JpaRepository<QA, Long> {
	long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(Instant from, Instant to);
}

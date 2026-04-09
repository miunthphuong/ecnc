package com.ecnc.website.repository;

import com.ecnc.website.entity.Customer;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    List<Customer> findAllByDeletedFalseOrderByUpdatedAtDesc();
    Optional<Customer> findByIdAndDeletedFalse(Long id);
    Optional<Customer> findByEmailIgnoreCase(String email);
    Optional<Customer> findByEmailIgnoreCaseAndDeletedFalse(String email);
}

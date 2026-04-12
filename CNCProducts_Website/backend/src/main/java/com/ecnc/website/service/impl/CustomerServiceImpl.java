package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.CustomerRequest;
import com.ecnc.website.dto.content.CustomerResponse;
import com.ecnc.website.dto.content.ContactSubmissionReplyRequest;
import com.ecnc.website.entity.ContactSubmission;
import com.ecnc.website.entity.Customer;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.CustomerMapper;
import com.ecnc.website.repository.CustomerRepository;
import com.ecnc.website.service.CustomerService;
import com.ecnc.website.service.SystemSettingsService;
import com.ecnc.website.util.AuditActorResolver;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final CustomerMapper customerMapper;
    private final SystemSettingsService systemSettingsService;

    @Override
    @Transactional(readOnly = true)
    public List<CustomerResponse> findAll() {
        return customerRepository.findAllByDeletedFalseOrderByUpdatedAtDesc().stream().map(customerMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerResponse findById(Long id) {
        return customerMapper.toResponse(findCustomer(id));
    }

    @Override
    public CustomerResponse create(CustomerRequest request) {
        String email = request.getEmail().trim();
        Customer existing = customerRepository.findByEmailIgnoreCase(email).orElse(null);
        if (existing != null && !existing.isDeleted()) {
            throw new BadRequestException("Customer email already exists");
        }

        Customer customer = existing == null ? Customer.builder().email(email).build() : existing;
        customer.setDeleted(false);
        customer.setDeletedAt(null);
        customer.setDeletedBy(null);
        customer.setName(request.getName().trim());
        customer.setEmail(email);
        customer.setCompany(trimToNull(request.getCompany()));
        customer.setPhone(trimToNull(request.getPhone()));

        Customer saved = customerRepository.save(customer);
        log.info("Created customer {}", saved.getEmail());
        return customerMapper.toResponse(saved);
    }

    @Override
    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer customer = findCustomer(id);
        String nextEmail = request.getEmail().trim();
        customerRepository.findByEmailIgnoreCase(nextEmail).ifPresent(existing -> {
            if (!existing.getId().equals(customer.getId())) {
                throw new BadRequestException("Customer email already exists");
            }
        });

        customer.setName(request.getName().trim());
        customer.setEmail(nextEmail);
        customer.setCompany(trimToNull(request.getCompany()));
        customer.setPhone(trimToNull(request.getPhone()));
        Customer saved = customerRepository.save(customer);
        log.info("Updated customer {}", saved.getEmail());
        return customerMapper.toResponse(saved);
    }

    @Override
    public void delete(Long id) {
        Customer customer = findCustomer(id);
        customer.setDeleted(true);
        customer.setDeletedAt(Instant.now());
        customer.setDeletedBy(AuditActorResolver.currentActor());
        customerRepository.save(customer);
        log.info("Soft deleted customer {} by {}", customer.getEmail(), customer.getDeletedBy());
    }

    @Override
    public void sendEmail(Long id, ContactSubmissionReplyRequest request) {
        Customer customer = findCustomer(id);
        String recipient = trimToNull(customer.getEmail());
        if (recipient == null) {
            throw new BadRequestException("Customer email is required to send a message");
        }

        systemSettingsService.sendContactReplyEmail(
            recipient,
            customer.getName(),
            request.getSubject(),
            request.getMessage(),
            request.isHtml()
        );
        log.info("Sent manual email to customer {} ({})", customer.getId(), recipient);
    }

    @Override
    public void upsertFromContactSubmission(ContactSubmission submission) {
        if (submission == null || submission.getEmail() == null || submission.getEmail().isBlank()) {
            return;
        }

        String email = submission.getEmail().trim();
        Customer customer = customerRepository.findByEmailIgnoreCase(email)
            .orElseGet(() -> Customer.builder().email(email).build());

        customer.setDeleted(false);
        customer.setDeletedAt(null);
        customer.setDeletedBy(null);
        customer.setName(firstNonBlank(submission.getName(), customer.getName(), "Unknown"));
        customer.setCompany(firstNonBlank(submission.getCompany(), customer.getCompany(), null));
        customer.setPhone(firstNonBlank(submission.getPhone(), customer.getPhone(), null));

        customerRepository.save(customer);
        log.info("Upserted customer from contact submission: {}", email);
    }

    private Customer findCustomer(Long id) {
        return customerRepository.findByIdAndDeletedFalse(id)
            .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String firstNonBlank(String preferred, String fallback, String defaultValue) {
        String preferredValue = trimToNull(preferred);
        if (preferredValue != null) {
            return preferredValue;
        }
        String fallbackValue = trimToNull(fallback);
        if (fallbackValue != null) {
            return fallbackValue;
        }
        return defaultValue;
    }
}

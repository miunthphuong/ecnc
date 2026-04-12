package com.ecnc.website.service.impl;

import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.ContactSubmissionRequest;
import com.ecnc.website.dto.content.ContactSubmissionReplyRequest;
import com.ecnc.website.dto.content.ContactSubmissionResponse;
import com.ecnc.website.dto.content.EmailDispatchLogResponse;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.entity.ContactSubmission;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.repository.ContactSubmissionRepository;
import com.ecnc.website.repository.EmailDispatchLogRepository;
import com.ecnc.website.service.ContactSubmissionService;
import com.ecnc.website.service.CustomerService;
import com.ecnc.website.service.SystemSettingsService;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ContactSubmissionServiceImpl implements ContactSubmissionService {

    private final ContactSubmissionRepository repository;
    private final EmailDispatchLogRepository emailDispatchLogRepository;
    private final SystemSettingsService systemSettingsService;
    private final CustomerService customerService;

    @Override
    public ContactSubmissionResponse submit(ContactSubmissionRequest request) {
        ContactSubmission submission = ContactSubmission.builder()
            .name(request.getName())
            .email(request.getEmail())
            .company(request.getCompany())
            .phone(request.getPhone())
            .subject(request.getSubject())
            .message(request.getMessage())
            .inquiryType(request.getInquiryType())
            .preferredCallTime(normalizePreferredCallTime(request.getPreferredCallTime()))
            .read(false)
            .build();
        ContactSubmission saved = repository.save(submission);
        customerService.upsertFromContactSubmission(saved);
        sendContactNotificationIfEnabled(saved);
        sendCustomerAutoReplyIfEnabled(saved);
        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ContactSubmissionResponse> findAll(int page, int size, String query, Boolean read, String inquiryType, Instant from, Instant to) {
        Specification<ContactSubmission> specification = buildSpecification(query, read, inquiryType, from, to);
        var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        var result = repository.findAll(specification, pageable);
        return PagedResponse.<ContactSubmissionResponse>builder()
            .content(result.getContent().stream().map(this::toResponse).toList())
            .page(result.getNumber())
            .size(result.getSize())
            .totalElements(result.getTotalElements())
            .totalPages(result.getTotalPages())
            .build();
    }

    @Override
    public ContactSubmissionResponse markRead(Long id) {
        ContactSubmission submission = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Contact submission not found"));
        submission.setRead(true);
        return toResponse(repository.save(submission));
    }

    @Override
    public ContactSubmissionResponse reply(Long id, ContactSubmissionReplyRequest request) {
        ContactSubmission submission = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Contact submission not found"));
        if (submission.getEmail() == null || submission.getEmail().isBlank()) {
            throw new BadRequestException("Contact submission has no recipient email");
        }

        systemSettingsService.sendContactReplyEmail(
            submission.getEmail(),
            submission.getName(),
            request.getSubject(),
            request.getMessage(),
            request.isHtml()
        );

        if (!submission.isRead()) {
            submission.setRead(true);
            submission = repository.save(submission);
        }
        return toResponse(submission);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmailDispatchLogResponse> getReplyLogs(Long id, int size) {
        ContactSubmission submission = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Contact submission not found"));

        int pageSize = Math.min(Math.max(size, 1), 50);
        var result = emailDispatchLogRepository.findByTypeAndRecipientOrderByCreatedAtDesc(
            "CONTACT_MANUAL_REPLY",
            submission.getEmail(),
            PageRequest.of(0, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        return result.getContent().stream().map(log -> EmailDispatchLogResponse.builder()
            .id(log.getId())
            .type(log.getType())
            .status(log.getStatus())
            .recipient(log.getRecipient())
            .subject(log.getSubject())
            .body(log.getBody())
            .errorMessage(log.getErrorMessage())
            .createdAt(log.getCreatedAt())
            .build()).toList();
    }

    @Override
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Contact submission not found");
        }
        repository.deleteById(id);
    }

    private ContactSubmissionResponse toResponse(ContactSubmission s) {
        return ContactSubmissionResponse.builder()
            .id(s.getId())
            .name(s.getName())
            .email(s.getEmail())
            .company(s.getCompany())
            .phone(s.getPhone())
            .subject(s.getSubject())
            .message(s.getMessage())
            .inquiryType(s.getInquiryType())
            .preferredCallTime(s.getPreferredCallTime())
            .read(s.isRead())
            .createdAt(s.getCreatedAt())
            .build();
    }

    private Specification<ContactSubmission> buildSpecification(String query, Boolean read, String inquiryType, Instant from, Instant to) {
        return (root, criteriaQuery, criteriaBuilder) -> {
            var predicates = new java.util.ArrayList<jakarta.persistence.criteria.Predicate>();

            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("name")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("email")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("company")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("subject")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("message")), pattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("inquiryType")), pattern)
                ));
            }

            if (read != null) {
                predicates.add(criteriaBuilder.equal(root.get("read"), read));
            }

            if (inquiryType != null && !inquiryType.isBlank()) {
                predicates.add(criteriaBuilder.equal(root.get("inquiryType"), inquiryType.trim().toUpperCase()));
            }

            if (from != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("createdAt"), from));
            }

            if (to != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("createdAt"), to));
            }

            return criteriaBuilder.and(predicates.toArray(jakarta.persistence.criteria.Predicate[]::new));
        };
    }

    private void sendContactNotificationIfEnabled(ContactSubmission submission) {
        try {
            systemSettingsService.sendContactNotificationEmail(
                "New contact form submission from %s".formatted(submission.getName()),
                buildContactNotificationBody(submission)
            );
        } catch (Exception exception) {
            log.warn("Unable to send contact submission notification for id={}", submission.getId(), exception);
        }
    }

    private void sendCustomerAutoReplyIfEnabled(ContactSubmission submission) {
        if (submission.getEmail() == null || submission.getEmail().isBlank()) {
            return;
        }
        try {
            systemSettingsService.sendContactAutoReplyEmail(submission.getEmail(), submission.getName());
        } catch (Exception exception) {
            log.warn("Unable to send contact auto reply for id={}", submission.getId(), exception);
        }
    }

    private String buildContactNotificationBody(ContactSubmission submission) {
        return "A new contact form submission was received.\n\n"
            + "Name: " + submission.getName() + "\n"
            + "Email: " + submission.getEmail() + "\n"
            + "Company: " + nullSafe(submission.getCompany()) + "\n"
            + "Phone: " + nullSafe(submission.getPhone()) + "\n"
            + "Inquiry type: " + (submission.getInquiryType() == null ? "OTHER" : submission.getInquiryType()) + "\n"
            + "Preferred call time: " + nullSafe(submission.getPreferredCallTime()) + "\n"
            + "Subject: " + nullSafe(submission.getSubject()) + "\n\n"
            + "Message:\n" + submission.getMessage();
    }

    private String normalizePreferredCallTime(String preferredCallTime) {
        if (preferredCallTime == null || preferredCallTime.isBlank()) {
            return "BUSINESS_HOURS";
        }
        return preferredCallTime.trim().toUpperCase();
    }

    private String nullSafe(String value) {
        return value == null || value.isBlank() ? "N/A" : value;
    }
}

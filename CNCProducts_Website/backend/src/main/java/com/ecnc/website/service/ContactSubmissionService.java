package com.ecnc.website.service;

import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.ContactSubmissionRequest;
import com.ecnc.website.dto.content.ContactSubmissionResponse;
import com.ecnc.website.entity.ContactInquiryType;
import java.time.Instant;

public interface ContactSubmissionService {
    ContactSubmissionResponse submit(ContactSubmissionRequest request);
    PagedResponse<ContactSubmissionResponse> findAll(int page, int size, String query, Boolean read, ContactInquiryType inquiryType, Instant from, Instant to);
    ContactSubmissionResponse markRead(Long id);
    void delete(Long id);
}

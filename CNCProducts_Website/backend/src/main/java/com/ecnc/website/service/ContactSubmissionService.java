package com.ecnc.website.service;

import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.EmailDispatchLogResponse;
import com.ecnc.website.dto.content.ContactSubmissionRequest;
import com.ecnc.website.dto.content.ContactSubmissionReplyRequest;
import com.ecnc.website.dto.content.ContactSubmissionResponse;
import java.time.Instant;
import java.util.List;

public interface ContactSubmissionService {
    ContactSubmissionResponse submit(ContactSubmissionRequest request);
    PagedResponse<ContactSubmissionResponse> findAll(int page, int size, String query, Boolean read, String inquiryType, Instant from, Instant to);
    ContactSubmissionResponse markRead(Long id);
    ContactSubmissionResponse reply(Long id, ContactSubmissionReplyRequest request);
    List<EmailDispatchLogResponse> getReplyLogs(Long id, int size);
    void delete(Long id);
}

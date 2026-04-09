package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ContactSubmissionResponse {

    private final Long id;
    private final String name;
    private final String email;
    private final String company;
    private final String phone;
    private final String subject;
    private final String message;
    private final String inquiryType;
    private final String preferredCallTime;
    private final boolean read;
    private final Instant createdAt;
}

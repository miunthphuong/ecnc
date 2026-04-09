package com.ecnc.website.dto.content;

import com.ecnc.website.entity.ContactInquiryType;
import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CustomerResponse {

    private final Long id;
    private final String name;
    private final String email;
    private final String company;
    private final String phone;
    private final ContactInquiryType inquiryType;
    private final String lastSubject;
    private final Instant createdAt;
    private final Instant updatedAt;
}

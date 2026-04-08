package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ContactResponse {

    private final Long id;
    private final String email;
    private final String phone;
    private final String address;
    private final String mapEmbedUrl;
    private final String workingHours;
    private final Instant createdAt;
    private final Instant updatedAt;
}

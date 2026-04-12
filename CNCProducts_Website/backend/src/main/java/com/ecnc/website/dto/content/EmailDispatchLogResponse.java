package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class EmailDispatchLogResponse {

    private final Long id;
    private final String type;
    private final String status;
    private final String recipient;
    private final String subject;
    private final String errorMessage;
    private final String body;
    private final Instant createdAt;
}
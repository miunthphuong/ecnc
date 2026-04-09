package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class QAResponse {

    private final Long id;
    private final String question;
    private final String answer;
    private final Integer displayOrder;
    private final boolean active;
    private final Instant createdAt;
    private final Instant updatedAt;
}

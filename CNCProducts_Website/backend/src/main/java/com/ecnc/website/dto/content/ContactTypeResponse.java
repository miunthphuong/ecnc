package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ContactTypeResponse {
    private final Long id;
    private final String name;
    private final String code;
    private final String description;
    private final boolean active;
    private final Integer displayOrder;
    private final Instant createdAt;
    private final Instant updatedAt;
}

package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ClientResponse {

    private final Long id;
    private final String name;
    private final String slug;
    private final String logoUrl;
    private final String websiteUrl;
    private final String summary;
    private final boolean active;
    private final Instant createdAt;
    private final Instant updatedAt;
}

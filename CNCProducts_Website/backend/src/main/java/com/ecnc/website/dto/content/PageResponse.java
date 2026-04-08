package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PageResponse {

    private final Long id;
    private final String title;
    private final String slug;
    private final String content;
    private final String metaTitle;
    private final String metaDescription;
    private final String heroImageUrl;
    private final Instant createdAt;
    private final Instant updatedAt;
}

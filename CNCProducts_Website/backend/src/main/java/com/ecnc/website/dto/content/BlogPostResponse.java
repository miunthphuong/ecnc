package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class BlogPostResponse {

    private final Long id;
    private final String title;
    private final String slug;
    private final String excerpt;
    private final String content;
    private final String coverImageUrl;
    private final String metaTitle;
    private final String metaDescription;
    private final Instant publishedAt;
    private final Long categoryId;
    private final String categoryName;
    private final String categorySlug;
    private final boolean active;
    private final Instant createdAt;
    private final Instant updatedAt;
}

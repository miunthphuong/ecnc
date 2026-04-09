package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ServiceResponse {

    private final Long id;
    private final String title;
    private final String slug;
    private final String shortDescription;
    private final String description;
    private final String metaTitle;
    private final String metaDescription;
    private final String imageUrl;
    private final boolean showInNavigation;
    private final Integer navigationOrder;
    private final boolean active;
    private final Instant createdAt;
    private final Instant updatedAt;
}

package com.ecnc.website.dto.content;

import java.time.Instant;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PortfolioResponse {

    private final Long id;
    private final String title;
    private final String slug;
    private final String description;
    private final String challengeSummary;
    private final String solutionSummary;
    private final String coverImageUrl;
    private final String metaTitle;
    private final String metaDescription;
    private final List<PortfolioImageResponse> images;
    private final boolean active;
    private final Instant createdAt;
    private final Instant updatedAt;
}

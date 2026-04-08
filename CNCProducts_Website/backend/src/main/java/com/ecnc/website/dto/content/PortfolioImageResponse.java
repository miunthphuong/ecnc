package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PortfolioImageResponse {

    private final Long id;
    private final String imageUrl;
    private final String altText;
    private final Instant createdAt;
    private final Instant updatedAt;
}

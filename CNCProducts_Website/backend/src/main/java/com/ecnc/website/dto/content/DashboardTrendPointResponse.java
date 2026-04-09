package com.ecnc.website.dto.content;

import java.time.LocalDate;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DashboardTrendPointResponse {

    private final LocalDate date;
    private final long contactSubmissions;
    private final long clients;
    private final long blogPosts;
    private final long portfolioItems;
    private final long total;
}
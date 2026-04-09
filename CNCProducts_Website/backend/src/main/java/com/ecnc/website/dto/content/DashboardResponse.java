package com.ecnc.website.dto.content;

import java.time.LocalDate;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DashboardResponse {

    private final long pages;
    private final long services;
    private final long portfolioItems;
    private final long blogPosts;
    private final long clients;
    private final long qaItems;
    private final long users;
    private final long contactSubmissions;
    private final String rangeType;
    private final LocalDate fromDate;
    private final LocalDate toDate;
    private final List<DashboardTrendPointResponse> trend;
    private final boolean emailEnabled;
    private final boolean smtpConfigured;
    private final boolean contactNotificationEnabled;
    private final boolean contactAutoReplyEnabled;
}

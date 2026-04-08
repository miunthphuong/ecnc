package com.ecnc.website.dto.content;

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
    private final boolean emailEnabled;
    private final boolean smtpConfigured;
    private final boolean contactNotificationEnabled;
    private final boolean contactAutoReplyEnabled;
}

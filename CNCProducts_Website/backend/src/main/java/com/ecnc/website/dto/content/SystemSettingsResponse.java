package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SystemSettingsResponse {

    private final Long id;
    private final String siteName;
    private final String supportEmail;
    private final String defaultLanguage;
    private final boolean emailEnabled;
    private final String smtpHost;
    private final Integer smtpPort;
    private final String smtpUsername;
    private final boolean smtpPasswordConfigured;
    private final String smtpFromEmail;
    private final String smtpFromName;
    private final boolean smtpAuthEnabled;
    private final boolean smtpStartTlsEnabled;
    private final boolean smtpSslEnabled;
    private final boolean contactNotificationEnabled;
    private final String contactNotificationRecipient;
    private final boolean contactAutoReplyEnabled;
    private final String contactAutoReplySubject;
    private final String contactAutoReplyBody;
    private final Instant updatedAt;
}
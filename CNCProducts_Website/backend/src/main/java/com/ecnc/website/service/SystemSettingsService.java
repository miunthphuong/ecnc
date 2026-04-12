package com.ecnc.website.service;

import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.EmailDispatchLogResponse;
import com.ecnc.website.dto.content.SystemSettingsRequest;
import com.ecnc.website.dto.content.SystemSettingsResponse;
import com.ecnc.website.dto.content.TestEmailRequest;

public interface SystemSettingsService {
    SystemSettingsResponse getSettings();
    SystemSettingsResponse updateSettings(SystemSettingsRequest request);
    void sendTestEmail(TestEmailRequest request);
    PagedResponse<EmailDispatchLogResponse> getEmailLogs(int page, int size);
    void sendContactNotificationEmail(String subject, String body);
    void sendContactAutoReplyEmail(String to, String customerName);
    void sendContactReplyEmail(String to, String customerName, String subject, String body, boolean isHtml);
    EmailSettingsSnapshot getEmailSettingsSnapshot();

    record EmailSettingsSnapshot(
        boolean emailEnabled,
        String siteName,
        String supportEmail,
        String smtpHost,
        Integer smtpPort,
        String smtpUsername,
        String smtpPassword,
        String smtpFromEmail,
        String smtpFromName,
        boolean smtpAuthEnabled,
        boolean smtpStartTlsEnabled,
        boolean smtpSslEnabled,
        boolean contactNotificationEnabled,
        String contactNotificationRecipient,
        boolean contactAutoReplyEnabled,
        String contactAutoReplySubject,
        String contactAutoReplyBody
    ) {
    }
}
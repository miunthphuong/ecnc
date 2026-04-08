package com.ecnc.website.dto.content;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SystemSettingsRequest {

    @NotBlank
    @Size(max = 120)
    private String siteName;

    @Email
    @Size(max = 255)
    private String supportEmail;

    @NotBlank
    @Size(max = 10)
    private String defaultLanguage;

    private boolean emailEnabled;

    @Size(max = 120)
    private String smtpHost;

    private Integer smtpPort;

    @Size(max = 255)
    private String smtpUsername;

    @Size(max = 255)
    private String smtpPassword;

    @Email
    @Size(max = 255)
    private String smtpFromEmail;

    @Size(max = 120)
    private String smtpFromName;

    private boolean smtpAuthEnabled;

    private boolean smtpStartTlsEnabled;

    private boolean smtpSslEnabled;

    private boolean contactNotificationEnabled;

    @Email
    @Size(max = 255)
    private String contactNotificationRecipient;

    private boolean contactAutoReplyEnabled;

    @Size(max = 255)
    private String contactAutoReplySubject;

    @Size(max = 5000)
    private String contactAutoReplyBody;
}
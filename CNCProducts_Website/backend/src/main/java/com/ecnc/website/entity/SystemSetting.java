package com.ecnc.website.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "system_settings")
@EqualsAndHashCode(callSuper = true)
public class SystemSetting extends BaseEntity {

    @Column(nullable = false, length = 120)
    private String siteName;

    @Column(length = 255)
    private String supportEmail;

    @Column(nullable = false, length = 10)
    private String defaultLanguage;

    @Column(nullable = false)
    private boolean emailEnabled;

    @Column(length = 120)
    private String smtpHost;

    @Column
    private Integer smtpPort;

    @Column(length = 255)
    private String smtpUsername;

    @Column(length = 2048)
    private String smtpPasswordEncrypted;

    @Column(length = 255)
    private String smtpFromEmail;

    @Column(length = 120)
    private String smtpFromName;

    @Column(nullable = false)
    private boolean smtpAuthEnabled;

    @Column(nullable = false)
    private boolean smtpStartTlsEnabled;

    @Column(nullable = false)
    private boolean smtpSslEnabled;

    @Column(nullable = false)
    private boolean contactNotificationEnabled;

    @Column(length = 255)
    private String contactNotificationRecipient;

    @Column(nullable = false)
    private boolean contactAutoReplyEnabled;

    @Column(length = 255)
    private String contactAutoReplySubject;

    @Column(columnDefinition = "TEXT")
    private String contactAutoReplyBody;
}
package com.ecnc.website.service.impl;

import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.EmailDispatchLogResponse;
import com.ecnc.website.dto.content.SystemSettingsRequest;
import com.ecnc.website.dto.content.SystemSettingsResponse;
import com.ecnc.website.dto.content.TestEmailRequest;
import com.ecnc.website.entity.EmailDispatchLog;
import com.ecnc.website.entity.SystemSetting;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.repository.EmailDispatchLogRepository;
import com.ecnc.website.repository.SystemSettingRepository;
import com.ecnc.website.service.SystemSettingsService;
import com.ecnc.website.util.SettingsCrypto;
import java.util.Properties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class SystemSettingsServiceImpl implements SystemSettingsService {

    private static final int SMTP_TIMEOUT_MS = 10000;

    private final SystemSettingRepository repository;
    private final EmailDispatchLogRepository emailDispatchLogRepository;
    private final SettingsCrypto settingsCrypto;

    @Override
    public SystemSettingsResponse getSettings() {
        return toResponse(getOrCreateSettings());
    }

    @Override
    public SystemSettingsResponse updateSettings(SystemSettingsRequest request) {
        validateEmailSettings(request);
        SystemSetting settings = getOrCreateSettings();
        settings.setSiteName(request.getSiteName().trim());
        settings.setSupportEmail(trimToNull(request.getSupportEmail()));
        settings.setDefaultLanguage(request.getDefaultLanguage().trim());
        settings.setEmailEnabled(request.isEmailEnabled());
        settings.setSmtpHost(trimToNull(request.getSmtpHost()));
        settings.setSmtpPort(request.getSmtpPort());
        settings.setSmtpUsername(trimToNull(request.getSmtpUsername()));
        if (request.getSmtpPassword() != null && !request.getSmtpPassword().isBlank()) {
            String normalizedPassword = normalizeSmtpPassword(request.getSmtpPassword());
            settings.setSmtpPasswordEncrypted(settingsCrypto.encrypt(normalizedPassword));
        }
        settings.setSmtpFromEmail(trimToNull(request.getSmtpFromEmail()));
        settings.setSmtpFromName(trimToNull(request.getSmtpFromName()));
        settings.setSmtpAuthEnabled(request.isSmtpAuthEnabled());
        settings.setSmtpStartTlsEnabled(request.isSmtpStartTlsEnabled());
        settings.setSmtpSslEnabled(request.isSmtpSslEnabled());
        settings.setContactNotificationEnabled(request.isContactNotificationEnabled());
        settings.setContactNotificationRecipient(trimToNull(request.getContactNotificationRecipient()));
        settings.setContactAutoReplyEnabled(request.isContactAutoReplyEnabled());
        settings.setContactAutoReplySubject(trimToNull(request.getContactAutoReplySubject()));
        settings.setContactAutoReplyBody(trimToNull(request.getContactAutoReplyBody()));
        return toResponse(repository.save(settings));
    }

    @Override
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public void sendTestEmail(TestEmailRequest request) {
        EmailSettingsSnapshot snapshot = getEmailSettingsSnapshot();
        validateSnapshotForSending(snapshot);
        sendEmail(
            "TEST",
            snapshot,
            request.getTo().trim(),
            "E-CNC system settings test email",
            "This is a test email from the E-CNC admin system settings page.\n\nIf you received this message, the SMTP configuration is working correctly.",
            false
        );
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<EmailDispatchLogResponse> getEmailLogs(int page, int size) {
        var result = emailDispatchLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return PagedResponse.<EmailDispatchLogResponse>builder()
            .content(result.getContent().stream().map(this::toEmailLogResponse).toList())
            .page(result.getNumber())
            .size(result.getSize())
            .totalElements(result.getTotalElements())
            .totalPages(result.getTotalPages())
            .build();
    }

    @Override
    public void sendContactNotificationEmail(String subject, String body) {
        EmailSettingsSnapshot snapshot = getEmailSettingsSnapshot();
        if (!snapshot.emailEnabled() || !snapshot.contactNotificationEnabled()) {
            return;
        }
        if (snapshot.contactNotificationRecipient() == null || snapshot.contactNotificationRecipient().isBlank()) {
            return;
        }
        validateSnapshotForSending(snapshot);
        sendEmail("CONTACT_NOTIFICATION", snapshot, snapshot.contactNotificationRecipient(), subject, body, false);
    }

    @Override
    public void sendContactAutoReplyEmail(String to, String customerName) {
        EmailSettingsSnapshot snapshot = getEmailSettingsSnapshot();
        if (!snapshot.emailEnabled() || !snapshot.contactAutoReplyEnabled()) {
            return;
        }
        validateSnapshotForSending(snapshot);
        String subject = snapshot.contactAutoReplySubject();
        if (subject == null || subject.isBlank()) {
            subject = "We received your message";
        }
        String bodyTemplate = snapshot.contactAutoReplyBody();
        String body = (bodyTemplate == null || bodyTemplate.isBlank())
            ? "Hello {{name}},\n\nThank you for contacting us. Our team has received your message and will respond soon.\n\nBest regards,\n{{siteName}}"
            : bodyTemplate;
        body = body
            .replace("{{name}}", (customerName == null || customerName.isBlank()) ? "Customer" : customerName)
            .replace("{{siteName}}", snapshot.siteName() == null ? "E-CNC" : snapshot.siteName());
        sendEmail("CONTACT_AUTO_REPLY", snapshot, to, subject, body, false);
    }

    @Override
    public void sendContactReplyEmail(String to, String customerName, String subject, String body, boolean isHtml) {
        EmailSettingsSnapshot snapshot = getEmailSettingsSnapshot();
        validateSnapshotForSending(snapshot);
        String resolvedSubject = subject == null || subject.isBlank() ? "Reply from E-CNC" : subject;
        String customer = (customerName == null || customerName.isBlank()) ? "Customer" : customerName;
        String siteName = snapshot.siteName() == null || snapshot.siteName().isBlank() ? "E-CNC" : snapshot.siteName();
        String resolvedBody = (body == null ? "" : body)
            .replace("{{name}}", customer)
            .replace("{{siteName}}", siteName);
        sendEmail("CONTACT_MANUAL_REPLY", snapshot, to, resolvedSubject, resolvedBody, isHtml);
    }

    @Override
    public EmailSettingsSnapshot getEmailSettingsSnapshot() {
        SystemSetting settings = getOrCreateSettings();
        return new EmailSettingsSnapshot(
            settings.isEmailEnabled(),
            settings.getSiteName(),
            settings.getSupportEmail(),
            settings.getSmtpHost(),
            settings.getSmtpPort(),
            settings.getSmtpUsername(),
            settingsCrypto.decrypt(settings.getSmtpPasswordEncrypted()),
            settings.getSmtpFromEmail(),
            settings.getSmtpFromName(),
            settings.isSmtpAuthEnabled(),
            settings.isSmtpStartTlsEnabled(),
            settings.isSmtpSslEnabled(),
            settings.isContactNotificationEnabled(),
            settings.getContactNotificationRecipient(),
            settings.isContactAutoReplyEnabled(),
            settings.getContactAutoReplySubject(),
            settings.getContactAutoReplyBody()
        );
    }

    private void sendEmail(String type, EmailSettingsSnapshot snapshot, String to, String subject, String body, boolean isHtml) {
        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost(snapshot.smtpHost());
        sender.setPort(snapshot.smtpPort() == null ? 587 : snapshot.smtpPort());
        sender.setUsername(snapshot.smtpUsername());
        sender.setPassword(normalizeSmtpPassword(snapshot.smtpPassword()));

        Properties props = sender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth", String.valueOf(snapshot.smtpAuthEnabled()));
        props.put("mail.smtp.starttls.enable", String.valueOf(snapshot.smtpStartTlsEnabled()));
        props.put("mail.smtp.ssl.enable", String.valueOf(snapshot.smtpSslEnabled()));
        props.put("mail.smtp.connectiontimeout", String.valueOf(SMTP_TIMEOUT_MS));
        props.put("mail.smtp.timeout", String.valueOf(SMTP_TIMEOUT_MS));
        props.put("mail.smtp.writetimeout", String.valueOf(SMTP_TIMEOUT_MS));
        props.put("mail.debug", "false");
        
        // For port 465 (SSL), configure socket factory
        if (snapshot.smtpSslEnabled() && snapshot.smtpPort() == 465) {
            props.put("mail.smtp.socketFactory.port", "465");
            props.put("mail.smtp.socketFactory.class", "javax.net.ssl.SSLSocketFactory");
            props.put("mail.smtp.socketFactory.fallback", "false");
        }
        
        // Ensure TLS compatibility
        if (snapshot.smtpStartTlsEnabled()) {
            props.put("mail.smtp.starttls.required", "true");
            props.put("mail.smtp.starttls.protocols", "TLSv1.2");
        }

        try {
            var message = sender.createMimeMessage();
            var helper = new MimeMessageHelper(message, isHtml, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(body, isHtml);
            if (snapshot.smtpFromName() != null && !snapshot.smtpFromName().isBlank()) {
                helper.setFrom(snapshot.smtpFromEmail(), snapshot.smtpFromName());
            } else {
                helper.setFrom(snapshot.smtpFromEmail());
            }
            if (snapshot.supportEmail() != null && !snapshot.supportEmail().isBlank()) {
                helper.setReplyTo(snapshot.supportEmail());
            }
            sender.send(message);
            recordEmailLog(type, "SUCCESS", to, subject, body, null);
        } catch (Exception exception) {
            // Log full exception chain to diagnose Gmail rejection cause
            StringBuilder chain = new StringBuilder();
            Throwable t = exception;
            while (t != null) { chain.append(t.getClass().getSimpleName()).append(": ").append(t.getMessage()).append(" >>> "); t = t.getCause(); }
            log.error("SMTP_FULL_ERROR: {}", chain.toString());
            String detail = extractErrorMessage(exception);
            recordEmailLog(type, "FAILED", to, subject, body, detail);
            throw new BadRequestException("Unable to send email with the current SMTP configuration: " + detail);
        }
    }

    private void recordEmailLog(String type, String status, String recipient, String subject, String body, String errorMessage) {
        String truncatedBody = body != null && body.length() > 5000 ? body.substring(0, 5000) : body;
        emailDispatchLogRepository.save(EmailDispatchLog.builder()
            .type(type)
            .status(status)
            .recipient(recipient)
            .subject(subject)
            .body(truncatedBody)
            .errorMessage(trimToNull(errorMessage))
            .build());
    }

    private EmailDispatchLogResponse toEmailLogResponse(EmailDispatchLog entity) {
        return EmailDispatchLogResponse.builder()
            .id(entity.getId())
            .type(entity.getType())
            .status(entity.getStatus())
            .recipient(entity.getRecipient())
            .subject(entity.getSubject())
            .body(entity.getBody())
            .errorMessage(entity.getErrorMessage())
            .createdAt(entity.getCreatedAt())
            .build();
    }

    private void validateEmailSettings(SystemSettingsRequest request) {
        if (!request.isEmailEnabled()) {
            return;
        }
        if (isBlank(request.getSmtpHost()) || request.getSmtpPort() == null || isBlank(request.getSmtpFromEmail())) {
            throw new BadRequestException("SMTP host, port, and from email are required when email is enabled");
        }
        if (request.isSmtpAuthEnabled() && isBlank(request.getSmtpUsername())) {
            throw new BadRequestException("SMTP username is required when SMTP authentication is enabled");
        }
    }

    private void validateSnapshotForSending(EmailSettingsSnapshot snapshot) {
        if (!snapshot.emailEnabled()) {
            throw new BadRequestException("Email sending is currently disabled in system settings");
        }
        if (isBlank(snapshot.smtpHost()) || snapshot.smtpPort() == null || isBlank(snapshot.smtpFromEmail())) {
            throw new BadRequestException("SMTP settings are incomplete. Please configure host, port, and from email first.");
        }
        if (snapshot.smtpAuthEnabled() && (isBlank(snapshot.smtpUsername()) || isBlank(snapshot.smtpPassword()))) {
            throw new BadRequestException("SMTP username and password are required when authentication is enabled");
        }
    }

    private SystemSetting getOrCreateSettings() {
        return repository.findAll().stream().findFirst().orElseGet(() -> repository.save(SystemSetting.builder()
            .siteName("E-CNC")
            .supportEmail(null)
            .defaultLanguage("en")
            .emailEnabled(false)
            .smtpPort(587)
            .smtpFromName("E-CNC")
            .smtpAuthEnabled(true)
            .smtpStartTlsEnabled(true)
            .smtpSslEnabled(false)
            .contactNotificationEnabled(false)
                .contactAutoReplyEnabled(false)
                .contactAutoReplySubject("We received your message")
                .contactAutoReplyBody("Hello {{name}},\\n\\nThank you for contacting us. Our team has received your message and will respond soon.\\n\\nBest regards,\\n{{siteName}}")
            .build()));
    }

    private SystemSettingsResponse toResponse(SystemSetting settings) {
        return SystemSettingsResponse.builder()
            .id(settings.getId())
            .siteName(settings.getSiteName())
            .supportEmail(settings.getSupportEmail())
            .defaultLanguage(settings.getDefaultLanguage())
            .emailEnabled(settings.isEmailEnabled())
            .smtpHost(settings.getSmtpHost())
            .smtpPort(settings.getSmtpPort())
            .smtpUsername(settings.getSmtpUsername())
            .smtpPasswordConfigured(settings.getSmtpPasswordEncrypted() != null && !settings.getSmtpPasswordEncrypted().isBlank())
            .smtpFromEmail(settings.getSmtpFromEmail())
            .smtpFromName(settings.getSmtpFromName())
            .smtpAuthEnabled(settings.isSmtpAuthEnabled())
            .smtpStartTlsEnabled(settings.isSmtpStartTlsEnabled())
            .smtpSslEnabled(settings.isSmtpSslEnabled())
            .contactNotificationEnabled(settings.isContactNotificationEnabled())
            .contactNotificationRecipient(settings.getContactNotificationRecipient())
            .contactAutoReplyEnabled(settings.isContactAutoReplyEnabled())
            .contactAutoReplySubject(settings.getContactAutoReplySubject())
            .contactAutoReplyBody(settings.getContactAutoReplyBody())
            .updatedAt(settings.getUpdatedAt())
            .build();
    }

    private String trimToNull(String value) {
        return isBlank(value) ? null : value.trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private String normalizeSmtpPassword(String password) {
        if (password == null) {
            return null;
        }
        // Remove ALL whitespace including non-breaking space (\u00A0) often pasted from browsers
        return password.replaceAll("[\\s\\u00A0\\u200B\\u200C\\u200D\\uFEFF]+", "").trim();
    }

    private String extractErrorMessage(Exception exception) {
        String message = exception.getMessage();
        Throwable cause = exception.getCause();
        if (isBlank(message) && cause != null) {
            message = cause.getMessage();
        }
        if (isBlank(message)) {
            return "Unknown SMTP error";
        }
        String compact = message.replaceAll("\\s+", " ").trim();
        return compact.length() > 260 ? compact.substring(0, 260) + "..." : compact;
    }
}
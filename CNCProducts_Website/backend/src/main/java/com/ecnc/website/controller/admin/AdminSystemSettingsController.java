package com.ecnc.website.controller.admin;

import com.ecnc.website.dto.common.ApiResponse;
import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.EmailDispatchLogResponse;
import com.ecnc.website.dto.content.SystemSettingsRequest;
import com.ecnc.website.dto.content.SystemSettingsResponse;
import com.ecnc.website.dto.content.TestEmailRequest;
import com.ecnc.website.service.SystemSettingsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/system-settings")
public class AdminSystemSettingsController {

    private final SystemSettingsService systemSettingsService;

    @GetMapping
    public ApiResponse<SystemSettingsResponse> getSettings() {
        return ApiResponse.success(systemSettingsService.getSettings());
    }

    @PutMapping
    public ApiResponse<SystemSettingsResponse> updateSettings(@Valid @RequestBody SystemSettingsRequest request) {
        return ApiResponse.success(systemSettingsService.updateSettings(request), "System settings updated successfully");
    }

    @PostMapping("/test-email")
    public ApiResponse<Void> sendTestEmail(@Valid @RequestBody TestEmailRequest request) {
        systemSettingsService.sendTestEmail(request);
        return ApiResponse.success(null, "Test email sent successfully");
    }

    @GetMapping("/email-logs")
    public ApiResponse<PagedResponse<EmailDispatchLogResponse>> getEmailLogs(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.success(systemSettingsService.getEmailLogs(page, size));
    }
}
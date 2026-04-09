package com.ecnc.website.controller.admin;

import com.ecnc.website.dto.common.ApiResponse;
import com.ecnc.website.dto.content.DashboardResponse;
import com.ecnc.website.service.DashboardService;
import com.ecnc.website.service.DashboardTestDataSeeder;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {

    private final DashboardService dashboardService;
    private final DashboardTestDataSeeder dashboardTestDataSeeder;

    @GetMapping
    public ApiResponse<DashboardResponse> getDashboard(
        @RequestParam(defaultValue = "month") String rangeType,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ApiResponse.success(dashboardService.getOverview(rangeType, from, to));
    }

    @PostMapping("/seed-test-data")
    public ApiResponse<String> seedDashboardTestData() {
        int daysSeeded = dashboardTestDataSeeder.seedTimelineTestData();
        return ApiResponse.success("Seeded dashboard test data for " + daysSeeded + " days.");
    }
}

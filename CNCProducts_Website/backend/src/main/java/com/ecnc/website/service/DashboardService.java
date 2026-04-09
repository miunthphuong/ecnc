package com.ecnc.website.service;

import com.ecnc.website.dto.content.DashboardResponse;
import java.time.LocalDate;

public interface DashboardService {
    DashboardResponse getOverview(String rangeType, LocalDate fromDate, LocalDate toDate);
}

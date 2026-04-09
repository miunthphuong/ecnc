package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.DashboardResponse;
import com.ecnc.website.dto.content.DashboardTrendPointResponse;
import com.ecnc.website.repository.BlogPostRepository;
import com.ecnc.website.repository.ClientRepository;
import com.ecnc.website.repository.ContactSubmissionRepository;
import com.ecnc.website.repository.PageRepository;
import com.ecnc.website.repository.PortfolioRepository;
import com.ecnc.website.repository.QARepository;
import com.ecnc.website.repository.ServiceRepository;
import com.ecnc.website.repository.UserRepository;
import com.ecnc.website.service.DashboardService;
import com.ecnc.website.service.SystemSettingsService;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final PageRepository pageRepository;
    private final ServiceRepository serviceRepository;
    private final PortfolioRepository portfolioRepository;
    private final BlogPostRepository blogPostRepository;
    private final ClientRepository clientRepository;
    private final QARepository qaRepository;
    private final UserRepository userRepository;
    private final ContactSubmissionRepository contactSubmissionRepository;
    private final SystemSettingsService systemSettingsService;

    @Override
    public DashboardResponse getOverview(String rangeType, LocalDate fromDate, LocalDate toDate) {
        DateRange range = resolveRange(rangeType, fromDate, toDate);
        var emailSnapshot = systemSettingsService.getEmailSettingsSnapshot();
        boolean smtpConfigured = emailSnapshot.smtpHost() != null
            && emailSnapshot.smtpPort() != null
            && emailSnapshot.smtpFromEmail() != null
            && (!emailSnapshot.smtpAuthEnabled() || (emailSnapshot.smtpUsername() != null && emailSnapshot.smtpPassword() != null));
        List<DashboardTrendPointResponse> trend = buildTrend(range);

        return DashboardResponse.builder()
            .pages(pageRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(range.from(), range.toExclusive()))
            .services(serviceRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(range.from(), range.toExclusive()))
            .portfolioItems(portfolioRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(range.from(), range.toExclusive()))
            .blogPosts(blogPostRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(range.from(), range.toExclusive()))
            .clients(clientRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(range.from(), range.toExclusive()))
            .qaItems(qaRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(range.from(), range.toExclusive()))
            .users(userRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(range.from(), range.toExclusive()))
            .contactSubmissions(contactSubmissionRepository.countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(range.from(), range.toExclusive()))
            .rangeType(range.type())
            .fromDate(range.fromDate())
            .toDate(range.toDate())
            .trend(trend)
            .emailEnabled(emailSnapshot.emailEnabled())
            .smtpConfigured(smtpConfigured)
            .contactNotificationEnabled(emailSnapshot.contactNotificationEnabled())
            .contactAutoReplyEnabled(emailSnapshot.contactAutoReplyEnabled())
            .build();
    }

    private List<DashboardTrendPointResponse> buildTrend(DateRange range) {
        Map<LocalDate, DailyTrend> dailyTrend = initializeTrend(range.fromDate(), range.toDate());

        accumulate(dailyTrend, contactSubmissionRepository.findCreatedAtByDateRange(range.from(), range.toExclusive()), TrendMetric.CONTACT_SUBMISSIONS);
        accumulate(dailyTrend, clientRepository.findCreatedAtByDateRange(range.from(), range.toExclusive()), TrendMetric.CLIENTS);
        accumulate(dailyTrend, blogPostRepository.findCreatedAtByDateRange(range.from(), range.toExclusive()), TrendMetric.BLOG_POSTS);
        accumulate(dailyTrend, portfolioRepository.findCreatedAtByDateRange(range.from(), range.toExclusive()), TrendMetric.PORTFOLIO_ITEMS);

        return dailyTrend.entrySet()
            .stream()
            .map(entry -> DashboardTrendPointResponse.builder()
                .date(entry.getKey())
                .contactSubmissions(entry.getValue().contactSubmissions())
                .clients(entry.getValue().clients())
                .blogPosts(entry.getValue().blogPosts())
                .portfolioItems(entry.getValue().portfolioItems())
                .total(entry.getValue().total())
                .build())
            .toList();
    }

    private Map<LocalDate, DailyTrend> initializeTrend(LocalDate fromDate, LocalDate toDate) {
        Map<LocalDate, DailyTrend> trend = new LinkedHashMap<>();
        for (LocalDate date = fromDate; !date.isAfter(toDate); date = date.plusDays(1)) {
            trend.put(date, new DailyTrend());
        }
        return trend;
    }

    private void accumulate(Map<LocalDate, DailyTrend> trend, List<Instant> timestamps, TrendMetric metric) {
        ZoneId zoneId = ZoneId.systemDefault();
        for (Instant timestamp : timestamps) {
            LocalDate date = timestamp.atZone(zoneId).toLocalDate();
            DailyTrend bucket = trend.get(date);
            if (bucket != null) {
                bucket.increment(metric);
            }
        }
    }

    private DateRange resolveRange(String requestedType, LocalDate requestedFrom, LocalDate requestedTo) {
        LocalDate today = LocalDate.now();
        String normalizedType = requestedType == null ? "month" : requestedType.trim().toLowerCase();

        LocalDate fromDate;
        LocalDate toDate;

        switch (normalizedType) {
            case "week" -> {
                fromDate = today.minusDays(6);
                toDate = today;
            }
            case "custom" -> {
                fromDate = requestedFrom != null ? requestedFrom : today.minusDays(6);
                toDate = requestedTo != null ? requestedTo : today;
            }
            case "month" -> {
                fromDate = today.minusDays(29);
                toDate = today;
            }
            default -> {
                fromDate = today.minusDays(29);
                toDate = today;
                normalizedType = "month";
            }
        }

        if (toDate.isBefore(fromDate)) {
            LocalDate temp = fromDate;
            fromDate = toDate;
            toDate = temp;
        }

        ZoneId zoneId = ZoneId.systemDefault();
        Instant from = fromDate.atStartOfDay(zoneId).toInstant();
        Instant toExclusive = toDate.plusDays(1).atStartOfDay(zoneId).toInstant();
        return new DateRange(normalizedType, fromDate, toDate, from, toExclusive);
    }

    private record DateRange(String type, LocalDate fromDate, LocalDate toDate, Instant from, Instant toExclusive) {
    }

    private enum TrendMetric {
        CONTACT_SUBMISSIONS,
        CLIENTS,
        BLOG_POSTS,
        PORTFOLIO_ITEMS
    }

    private static final class DailyTrend {

        private long contactSubmissions;
        private long clients;
        private long blogPosts;
        private long portfolioItems;

        private void increment(TrendMetric metric) {
            switch (metric) {
                case CONTACT_SUBMISSIONS -> contactSubmissions++;
                case CLIENTS -> clients++;
                case BLOG_POSTS -> blogPosts++;
                case PORTFOLIO_ITEMS -> portfolioItems++;
            }
        }

        private long contactSubmissions() {
            return contactSubmissions;
        }

        private long clients() {
            return clients;
        }

        private long blogPosts() {
            return blogPosts;
        }

        private long portfolioItems() {
            return portfolioItems;
        }

        private long total() {
            return contactSubmissions + clients + blogPosts + portfolioItems;
        }
    }
}

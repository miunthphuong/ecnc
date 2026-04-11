package com.ecnc.website.service;

import com.ecnc.website.entity.Category;
import com.ecnc.website.repository.CategoryRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardTestDataSeeder {

    private final JdbcTemplate jdbcTemplate;
    private final CategoryRepository categoryRepository;

    @Transactional
    public int seedTimelineTestData() {
        Category statsCategory = categoryRepository.findBySlug("stats-seed")
            .orElseGet(() -> categoryRepository.save(Category.builder()
                .name("Statistics Seed")
                .slug("stats-seed")
                .build()));

        cleanupDashboardSeedData();

        final int totalDays = 120;
        LocalDate today = LocalDate.now();
        ZoneId zoneId = ZoneId.systemDefault();

        int clientIndex = 1;
        int blogIndex = 1;
        int portfolioIndex = 1;
        int contactIndex = 1;

        for (int dayOffset = totalDays - 1; dayOffset >= 0; dayOffset--) {
            LocalDate date = today.minusDays(dayOffset);
            Instant createdAt = date.atTime(10, 15).atZone(zoneId).toInstant();
            Instant updatedAt = createdAt.plusSeconds(1800);

            int contactsPerDay = (dayOffset % 5 == 0) ? 3 : ((dayOffset % 3 == 0) ? 2 : 1);
            int clientsPerDay = dayOffset % 7 == 0 ? 1 : 0;
            int blogsPerDay = dayOffset % 4 == 0 ? 1 : 0;
            int portfoliosPerDay = dayOffset % 6 == 0 ? 1 : 0;

            for (int i = 0; i < contactsPerDay; i++) {
                insertContactSubmission(contactIndex++, createdAt.plusSeconds(i * 900L), updatedAt.plusSeconds(i * 900L));
            }
            for (int i = 0; i < clientsPerDay; i++) {
                insertClient(clientIndex++, createdAt.plusSeconds(i * 600L), updatedAt.plusSeconds(i * 600L));
            }
            for (int i = 0; i < blogsPerDay; i++) {
                insertBlogPost(blogIndex++, statsCategory.getId(), createdAt.plusSeconds(i * 1200L), updatedAt.plusSeconds(i * 1200L));
            }
            for (int i = 0; i < portfoliosPerDay; i++) {
                insertPortfolio(portfolioIndex++, createdAt.plusSeconds(i * 1500L), updatedAt.plusSeconds(i * 1500L));
            }
        }

        return totalDays;
    }

    private void cleanupDashboardSeedData() {
        jdbcTemplate.update("delete from blog_posts where slug like 'stats-seed-blog-%'");
        jdbcTemplate.update("delete from portfolios where slug like 'stats-seed-portfolio-%'");
        jdbcTemplate.update("delete from clients where slug like 'stats-seed-client-%'");
        jdbcTemplate.update("delete from contact_submissions where email like 'stats-seed-%@example.test'");
    }

    private void insertContactSubmission(int index, Instant createdAt, Instant updatedAt) {
        jdbcTemplate.update(
            """
                insert into contact_submissions
                (name, email, company, phone, subject, message, inquiry_type, is_read, created_at, updated_at, deleted)
                values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            "Stats Seed Contact " + index,
            "stats-seed-" + index + "@example.test",
            "Seeded Company",
            "+1 (555) 000-" + String.format("%04d", index),
            "Dashboard Trend Test #" + index,
            "Synthetic contact submission used for dashboard range testing.",
            inquiryTypeByIndex(index),
            Boolean.FALSE,
            createdAt,
            updatedAt,
            Boolean.FALSE
        );
    }

    private void insertClient(int index, Instant createdAt, Instant updatedAt) {
        jdbcTemplate.update(
            """
                insert into clients
                (name, slug, logo_url, website_url, summary, created_at, updated_at, deleted)
                values (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            "Stats Seed Client " + index,
            "stats-seed-client-" + index,
            "https://dummyimage.com/240x120/0f172a/ffffff&text=Stats+Client+" + index,
            "https://stats-seed-client-" + index + ".example.test",
            "Synthetic client record for dashboard growth trend validation.",
            createdAt,
            updatedAt,
            Boolean.FALSE
        );
    }

    private void insertBlogPost(int index, Long categoryId, Instant createdAt, Instant updatedAt) {
        jdbcTemplate.update(
            """
                insert into blog_posts
                (title, slug, excerpt, content, cover_image_url, meta_title, meta_description, published_at, category_id, created_at, updated_at, deleted)
                values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            "Stats Seed Blog Post " + index,
            "stats-seed-blog-" + index,
            "Synthetic excerpt for dashboard trend validation.",
            "Synthetic blog content generated to test week/month/custom dashboard statistics.",
            photo(((index - 1) % 24) + 1),
            "Stats Seed Blog Post " + index + " | E-CNC",
            "Synthetic blog record for dashboard analytics testing.",
            createdAt,
            categoryId,
            createdAt,
            updatedAt,
            Boolean.FALSE
        );
    }

    private void insertPortfolio(int index, Instant createdAt, Instant updatedAt) {
        jdbcTemplate.update(
            """
                insert into portfolios
                (title, slug, description, challenge_summary, solution_summary, cover_image_url, meta_title, meta_description, created_at, updated_at, deleted)
                values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            "Stats Seed Portfolio " + index,
            "stats-seed-portfolio-" + index,
            "Synthetic portfolio description used for dashboard trend testing.",
            "Synthetic challenge summary.",
            "Synthetic solution summary.",
            photo(((index + 6 - 1) % 24) + 1),
            "Stats Seed Portfolio " + index + " | E-CNC",
            "Synthetic portfolio record for analytics testing.",
            createdAt,
            updatedAt,
            Boolean.FALSE
        );
    }

    private String photo(int index) {
        return String.format("/images/cnc/photos/cnc-photo-%02d.jpg", index);
    }

    private String inquiryTypeByIndex(int index) {
        String[] types = {"SERVICE_REQUEST", "SERVICE_DISCOVERY", "COMPANY_INFO", "PARTNERSHIP", "OTHER"};
        return types[index % types.length];
    }
}
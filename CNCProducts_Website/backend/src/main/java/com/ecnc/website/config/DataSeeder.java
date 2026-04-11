package com.ecnc.website.config;

import com.ecnc.website.entity.BlogPost;
import com.ecnc.website.entity.Category;
import com.ecnc.website.entity.Client;
import com.ecnc.website.entity.Contact;
import com.ecnc.website.entity.ContactType;
import com.ecnc.website.entity.NavigationSection;
import com.ecnc.website.entity.Page;
import com.ecnc.website.entity.Portfolio;
import com.ecnc.website.entity.PortfolioImage;
import com.ecnc.website.entity.QA;
import com.ecnc.website.entity.Role;
import com.ecnc.website.entity.ServiceEntity;
import com.ecnc.website.entity.User;
import com.ecnc.website.repository.BlogPostRepository;
import com.ecnc.website.repository.CategoryRepository;
import com.ecnc.website.repository.ClientRepository;
import com.ecnc.website.repository.ContactRepository;
import com.ecnc.website.repository.ContactTypeRepository;
import com.ecnc.website.repository.PageRepository;
import com.ecnc.website.repository.PortfolioRepository;
import com.ecnc.website.repository.QARepository;
import com.ecnc.website.repository.ServiceRepository;
import com.ecnc.website.repository.UserRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
@RequiredArgsConstructor
public class DataSeeder {

    private final UserRepository userRepository;
    private final PageRepository pageRepository;
    private final ServiceRepository serviceRepository;
    private final CategoryRepository categoryRepository;
    private final BlogPostRepository blogPostRepository;
    private final PortfolioRepository portfolioRepository;
    private final ClientRepository clientRepository;
    private final QARepository qaRepository;
    private final ContactRepository contactRepository;
    private final ContactTypeRepository contactTypeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Value("${app.seed.dashboard-test-data:false}")
    private boolean seedDashboardTestData;

    @Bean
    CommandLineRunner seedDatabase() {
        return args -> {
            normalizeLegacyData();
            seedUsers();
            seedPages();
            seedServices();
            seedBlog();
            seedPortfolio();
            seedClients();
            seedQa();
            seedContact();
            seedContactTypes();
            seedContactSubmissions();
            seedDashboardTrendTestData();
        };
    }

    private void normalizeLegacyData() {
        safeUpdate("update pages set show_in_navigation = false where show_in_navigation is null");
        safeUpdate("update services set show_in_navigation = false where show_in_navigation is null");
        safeUpdate("update pages set navigation_order = 0 where navigation_order is null");
        safeUpdate("update services set navigation_order = 0 where navigation_order is null");
        safeUpdate("update pages set deleted = false where deleted is null");
        safeUpdate("update services set deleted = false where deleted is null");
        safeUpdate("update users set deleted = false where deleted is null");
        safeUpdate("update portfolios set deleted = false, deleted_at = null, deleted_by = null where slug like 'precision-housing-project-%'");
        safeUpdate("update blog_posts set deleted = false, deleted_at = null, deleted_by = null where slug like 'cnc-milling-insight-%'");
        safeUpdate("update contact_submissions set inquiry_type = 'OTHER' where inquiry_type is null");
    }

    private void safeUpdate(String sql) {
        try {
            jdbcTemplate.update(sql);
        } catch (Exception ignored) {
            // Legacy local schemas may differ; best-effort normalization is enough.
        }
    }

    private void seedDashboardTrendTestData() {
        if (!seedDashboardTestData) {
            return;
        }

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

        System.out.println("Seeded dashboard trend test data for " + totalDays + " days.");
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

    private void seedUsers() {
        if (userRepository.count() > 0) {
            return;
        }
        userRepository.save(User.builder()
            .username("admin")
            .password(passwordEncoder.encode("Admin@12345"))
            .role(Role.ADMIN)
            .build());
    }

    private void seedPages() {
        upsertPage(
            "home",
            "Home",
            "E-CNC delivers precision CNC milling with a practical path from prototype validation to stable production execution.",
            photo(18),
            NavigationSection.NONE,
            false,
            0
        );
        upsertPage(
            "contact",
            "Contact",
            "Contact E-CNC to discuss CNC machining scope, delivery planning, and production support requirements.",
            photo(17),
            NavigationSection.NONE,
            false,
            0
        );
        upsertPage(
            "about-us",
            "About Us",
            "E-CNC combines engineering rigor with dependable CNC milling execution for industrial parts, fixtures, and repeatable production programs.",
            photo(19),
            NavigationSection.COMPANY,
            true,
            1
        );
        upsertPage(
            "why-e-cnc",
            "Why E-CNC",
            "We balance technical investigation, transparent communication, and process stability to reduce risk from prototype to release.",
            photo(20),
            NavigationSection.COMPANY,
            true,
            2
        );
        upsertPage(
            "expertise",
            "Our Expertise",
            "From complex prototypes to recurring orders, our team supports tight-tolerance milling requirements across industrial sectors.",
            photo(21),
            NavigationSection.WORK,
            true,
            1
        );
        upsertPage(
            "experience",
            "Experience",
            "Our production record includes machined housings, automation components, tooling plates, and assembly-critical precision parts.",
            photo(22),
            NavigationSection.WORK,
            true,
            2
        );
    }

    private void seedServices() {
        upsertService(
            "new-product-development",
            "New Product Development",
            "Rapid path from concept intent to machined validation parts.",
            photo(1),
            true,
            1
        );
        upsertService(
            "engineering-investigation",
            "Engineering Investigation",
            "Detailed manufacturability review, fixture strategy, and process planning.",
            photo(2),
            true,
            2
        );
        upsertService(
            "production",
            "Production",
            "Reliable CNC milling capacity for low-volume and recurring production orders.",
            photo(3),
            true,
            3
        );
        upsertService(
            "precision-fixturing",
            "Precision Fixturing",
            "Fixture and workholding design to improve setup repeatability and positional consistency.",
            photo(4),
            false,
            0
        );
        upsertService(
            "dfm-review",
            "DFM Review",
            "Design-for-manufacturing guidance to reduce machining risk and stabilize cycle time.",
            photo(5),
            false,
            0
        );
        upsertService(
            "tight-tolerance-milling",
            "Tight-Tolerance Milling",
            "Precision milling workflows for geometry that demands strict dimensional control.",
            photo(6),
            false,
            0
        );
        upsertService(
            "surface-finishing-support",
            "Surface Finishing Support",
            "Integrated support for deburring, post-machining finishing, and handoff requirements.",
            photo(7),
            false,
            0
        );
        upsertService(
            "inspection-documentation",
            "Inspection Documentation",
            "Structured FAI and dimensional reporting aligned with customer quality expectations.",
            photo(8),
            false,
            0
        );
    }

    private void seedBlog() {
        Category category = categoryRepository.findBySlug("insights")
            .orElseGet(() -> categoryRepository.save(Category.builder().name("Insights").slug("insights").build()));

        List<String> titles = List.of(
            "How To Improve CNC Setup Repeatability In Small Batches",
            "5 DFM Checks Before Releasing A Milling Drawing",
            "Balancing Cycle Time And Surface Quality On Aluminum Parts",
            "Fixture Design Patterns That Reduce Datum Drift",
            "When To Choose Prototype Tooling Vs Production Tooling",
            "Common Causes Of Dimensional Variation In Pocket Milling",
            "How First Article Inspection Accelerates Production Handover",
            "Programming Strategies For Thin-Wall Machined Features",
            "Building Better RFQ Packages For Faster CNC Quoting",
            "Managing Heat And Tool Wear In Long-Run Production",
            "Inspection Planning For Complex Multi-Face Components",
            "From CAD To Chips: Practical Steps For Launch Confidence"
        );
        List<String> images = List.of(
            photo(9),
            photo(10),
            photo(11),
            photo(12),
            photo(13),
            photo(14),
            photo(15),
            photo(16),
            photo(17),
            photo(18),
            photo(23),
            photo(24)
        );

        for (int index = 0; index < titles.size(); index++) {
            int number = index + 1;
            String slug = "cnc-milling-insight-" + number;
            String title = titles.get(index);
            BlogPost post = blogPostRepository.findBySlug(slug).orElseGet(() -> BlogPost.builder()
                .slug(slug)
                .publishedAt(Instant.now().minusSeconds(number * 86400L))
                .build());
            post.setTitle(title);
            post.setExcerpt("Practical shop-floor guidance for improving quality, lead time, and machining consistency.");
            post.setContent("This sample article explains how E-CNC plans machining strategy, controls tolerances, and prepares stable handoff from prototype to production.");
            post.setCoverImageUrl(images.get(index));
            post.setMetaTitle(title + " | E-CNC");
            post.setMetaDescription("Sample insight article used to populate richer CMS content for demos.");
            post.setCategory(category);
            if (post.getPublishedAt() == null) {
                post.setPublishedAt(Instant.now().minusSeconds(number * 86400L));
            }
            blogPostRepository.save(post);
        }
    }

    private void seedPortfolio() {

        List<String> coverImages = List.of(
            photo(21),
            photo(22),
            photo(23),
            photo(24),
            photo(13),
            photo(14),
            photo(15),
            photo(16)
        );

        for (int index = 1; index <= 8; index++) {
            String slug = "precision-housing-project-" + index;
            Portfolio portfolio = portfolioRepository.findBySlug(slug).orElseGet(() -> Portfolio.builder().slug(slug).build());
            boolean isNewPortfolio = portfolio.getId() == null;
            portfolio.setTitle("Precision Housing Project " + index);
            portfolio.setDescription("A representative multi-stage CNC milling program delivered for industrial equipment with tight quality and schedule constraints.");
            portfolio.setChallengeSummary("Required stable datum control, repeatable setup logic, and short lead time under strict tolerance targets.");
            portfolio.setSolutionSummary("E-CNC implemented fixture strategy, toolpath optimization, and inspection checkpoints to stabilize output.");
            portfolio.setCoverImageUrl(coverImages.get(index - 1));
            portfolio.setMetaTitle("Precision Housing Project " + index + " | E-CNC");
            portfolio.setMetaDescription("Sample portfolio entry with detailed challenge and solution content for richer demos.");

            if (isNewPortfolio) {
                List<String> detailImages = new ArrayList<>(List.of(
                    coverImages.get(index - 1),
                    photo(((index + 8 - 1) % 24) + 1),
                    photo(((index + 16 - 1) % 24) + 1)
                ));

                for (int i = 0; i < detailImages.size(); i++) {
                    portfolio.getImages().add(PortfolioImage.builder()
                        .imageUrl(detailImages.get(i))
                        .altText("Project " + index + " image " + (i + 1))
                        .portfolio(portfolio)
                        .build());
                }
            }
            portfolioRepository.save(portfolio);
        }
    }

    private void seedClients() {
        upsertClient("Apex Motion", "Automation component supplier for high-mix production lines.", "https://apex-motion.example.com");
        upsertClient("Northline Systems", "Manufacturing systems integrator focused on reliability and uptime.", "https://northline-systems.example.com");
        upsertClient("Forge Industrial", "Heavy-duty industrial products manufacturer with global shipment programs.", "https://forge-industrial.example.com");
        upsertClient("Vertex Dynamics", "Robotics subsystem builder requiring repeatable precision components.", "https://vertex-dynamics.example.com");
        upsertClient("Blue Harbor Energy", "Energy infrastructure team with strict material and traceability standards.", "https://blue-harbor-energy.example.com");
        upsertClient("Summit Automation", "Factory automation provider scaling from pilot cells to full production.", "https://summit-automation.example.com");
        upsertClient("Titan Instruments", "Measurement equipment company with demanding tolerance requirements.", "https://titan-instruments.example.com");
        upsertClient("Helix MedTech", "Medical device assembly supplier requiring controlled machining workflows.", "https://helix-medtech.example.com");
        upsertClient("Redline Mobility", "Precision component partner for electric mobility platforms.", "https://redline-mobility.example.com");
        upsertClient("Harbor Process", "Process equipment OEM with recurring machined part demand.", "https://harbor-process.example.com");
    }

    private void seedQa() {
        List<QA> existing = qaRepository.findAll();
        Set<String> questions = existing.stream().map(QA::getQuestion).collect(Collectors.toSet());
        int displayOrder = existing.stream().map(QA::getDisplayOrder).max(Integer::compareTo).orElse(0) + 1;

        List<QA> candidates = List.of(
            qa("What materials do you machine?", "We support aluminum, steel, stainless, engineering plastics, and selected specialty materials."),
            qa("Do you support prototypes and production?", "Yes. We handle early validation work and recurring production with consistent process discipline."),
            qa("Can you assist with manufacturability review?", "Yes. Engineering investigation is a core service and helps reduce risk before production release."),
            qa("What tolerance range can you support?", "Tolerance capability depends on geometry and material, and is confirmed during technical review and sampling."),
            qa("Do you provide first article inspection reports?", "Yes. We can provide FAI and dimensional reports based on your drawing and quality requirements."),
            qa("Can you manage repeat orders after prototype approval?", "Yes. We use repeatable setup and inspection checkpoints to support stable recurring production."),
            qa("Do you machine customer-supplied material?", "We can support customer-supplied stock after material verification and traceability alignment."),
            qa("How do you handle urgent jobs?", "Urgent requests are reviewed for scope, fixture complexity, and machine loading to provide realistic commitments."),
            qa("Can you support secondary finishing?", "We coordinate common finishing and post-process steps when required by part function or appearance."),
            qa("What file formats do you accept for quoting?", "We accept PDF drawings and common CAD exchange files with clear notes and tolerance callouts.")
        );

        for (QA candidate : candidates) {
            if (questions.contains(candidate.getQuestion())) {
                continue;
            }
            candidate.setDisplayOrder(displayOrder++);
            qaRepository.save(candidate);
        }
    }

    private void seedContact() {
        Set<String> emails = contactRepository.findAll().stream().map(Contact::getEmail).collect(Collectors.toSet());

        List<Contact> contacts = List.of(
            Contact.builder()
                .email("contact@e-cnc.com")
                .phone("+1 (555) 210-4400")
                .address("125 Industrial Way, Irvine, CA")
                .workingHours("Mon - Fri, 08:00 - 18:00")
                .mapEmbedUrl("https://maps.google.com")
                .build(),
            Contact.builder()
                .email("sales@e-cnc.com")
                .phone("+1 (555) 210-4422")
                .address("270 Precision Park, Santa Ana, CA")
                .workingHours("Mon - Sat, 08:30 - 19:00")
                .mapEmbedUrl("https://maps.google.com")
                .build()
        );

        contacts.stream()
            .filter(contact -> !emails.contains(contact.getEmail()))
            .forEach(contactRepository::save);
    }

    private void seedContactSubmissions() {
        Long existing = jdbcTemplate.queryForObject(
            "select count(*) from contact_submissions where email like 'seed.%@e-cnc.seed'", Long.class);
        if (existing != null && existing > 0) {
            return;
        }

        record Sub(String name, String email, String company, String phone, String subject, String message, String inquiryType) {}

        List<Sub> samples = List.of(
            new Sub("Nguyen Van An", "seed.van-an@e-cnc.seed", "MFG Vietnam Co.", "+84 91 234 5678",
                "Requesting quote for custom CNC aluminium parts",
                "We need a batch of 50 aluminium housing parts machined to ±0.02 mm. Please advise on lead time and pricing.",
                "SERVICE_REQUEST"),
            new Sub("Tran Thi Bich", "seed.bich-tran@e-cnc.seed", "Precision Hub", "+84 90 876 5432",
                "Production order for stainless steel brackets",
                "Following our prototype approval, we would like to place a recurring production order of 200 brackets per month.",
                "SERVICE_REQUEST"),
            new Sub("Le Minh Duc", "seed.duc-le@e-cnc.seed", "AutoParts IO", "+84 93 111 2233",
                "Urgent: 5-axis milling for transmission housing",
                "We have an urgent requirement for 10 transmission housings. Tight tolerances on bore diameters. Can you accommodate?",
                "SERVICE_REQUEST"),
            new Sub("Pham Quoc Hung", "seed.hung-pq@e-cnc.seed", "Viet Industrial", "+84 98 555 7890",
                "What materials can you machine?",
                "We are evaluating CNC suppliers for our titanium and Inconel components. Would like to understand your material capabilities.",
                "SERVICE_DISCOVERY"),
            new Sub("Do Thanh Liem", "seed.liem-do@e-cnc.seed", "TechParts VN", "+84 97 333 4411",
                "Tolerance capabilities and inspection process",
                "Could you walk us through your tolerance capabilities and how you handle FAI for complex multi-face components?",
                "SERVICE_DISCOVERY"),
            new Sub("Vu Thi Mai", "seed.mai-vu@e-cnc.seed", "NextStep MFG", "+84 96 222 8800",
                "Information about your company background",
                "We are performing a supplier evaluation. Could you share information about your company history, certifications, and team size?",
                "COMPANY_INFO"),
            new Sub("Hoang Van Nam", "seed.nam-hv@e-cnc.seed", "Solar System VN", "+84 94 777 3322",
                "Case studies and past project references",
                "Before engaging, we would like to review past projects similar to our requirements. Do you have case studies or references available?",
                "COMPANY_INFO"),
            new Sub("Nguyen Thi Oanh", "seed.oanh-nt@e-cnc.seed", "Global Parts Inc.", "+84 91 888 4455",
                "Potential partnership for outsourced CNC capacity",
                "Our factory is at capacity and we are looking for a reliable CNC partner to handle overflow production. Would you be open to discussing a partnership arrangement?",
                "PARTNERSHIP"),
            new Sub("Bui Xuan Phuc", "seed.phuc-bx@e-cnc.seed", "Tech Alliance VN", "+84 90 123 9988",
                "Reseller and referral partnership opportunity",
                "We connect OEM clients with manufacturing partners across Southeast Asia. We would like to explore a referral partnership with E-CNC.",
                "PARTNERSHIP"),
            new Sub("Ly Kim Quynh", "seed.quynh-lk@e-cnc.seed", "Startup Robotics", "+84 98 444 6677",
                "General question about order process",
                "Hi, I just found your website. How does the quoting and ordering process work for a first-time customer?",
                "OTHER"),
            new Sub("Dinh Van Son", "seed.son-dv@e-cnc.seed", null, "+84 93 666 5544",
                "Feedback on machining quote turnaround",
                "I received a quote last week and wanted to provide feedback on the response time and detail level — both were excellent.",
                "OTHER")
        );

        Instant now = Instant.now();
        for (int i = 0; i < samples.size(); i++) {
            Sub s = samples.get(i);
            jdbcTemplate.update(
                """
                    insert into contact_submissions
                    (name, email, company, phone, subject, message, inquiry_type, is_read, created_at, updated_at, deleted)
                    values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                s.name(), s.email(), s.company(), s.phone(),
                s.subject(), s.message(), s.inquiryType(),
                Boolean.FALSE,
                now.minusSeconds((long) (samples.size() - i) * 3600),
                now.minusSeconds((long) (samples.size() - i) * 3600),
                Boolean.FALSE
            );
        }
    }

    private void seedContactTypes() {
        List<ContactType> defaults = List.of(
            ContactType.builder().name("Request CNC machining services").code("SERVICE_REQUEST").description("Customer requests CNC service execution").displayOrder(1).build(),
            ContactType.builder().name("Explore service capabilities").code("SERVICE_DISCOVERY").description("Customer asks about capabilities or process").displayOrder(2).build(),
            ContactType.builder().name("Learn about your company").code("COMPANY_INFO").description("Customer asks for company information").displayOrder(3).build(),
            ContactType.builder().name("Partnership opportunity").code("PARTNERSHIP").description("Customer proposes partnership or collaboration").displayOrder(4).build(),
            ContactType.builder().name("Other inquiry").code("OTHER").description("Other uncategorized contact purpose").displayOrder(5).build()
        );

        for (ContactType candidate : defaults) {
            contactTypeRepository.findByCode(candidate.getCode()).ifPresentOrElse(existing -> {
                existing.setName(candidate.getName());
                existing.setDescription(candidate.getDescription());
                existing.setDisplayOrder(candidate.getDisplayOrder());
                if (existing.isDeleted()) {
                    existing.setDeleted(false);
                    existing.setDeletedAt(null);
                    existing.setDeletedBy(null);
                }
                contactTypeRepository.save(existing);
            }, () -> contactTypeRepository.save(candidate));
        }
    }

    private void upsertPage(String slug, String title, String content, String heroImageUrl, NavigationSection navigationSection, boolean showInNavigation, int navigationOrder) {
        Page page = pageRepository.findBySlug(slug).orElseGet(() -> Page.builder().slug(slug).build());
        page.setTitle(title);
        page.setContent(content);
        page.setMetaTitle(title + " | E-CNC");
        page.setMetaDescription(content);
        page.setHeroImageUrl(heroImageUrl);
        page.setNavigationSection(navigationSection);
        page.setShowInNavigation(showInNavigation);
        page.setNavigationOrder(navigationOrder);
        pageRepository.save(page);
    }

    private void upsertService(String slug, String title, String description, String imageUrl, boolean showInNavigation, int navigationOrder) {
        ServiceEntity service = serviceRepository.findBySlug(slug).orElseGet(() -> ServiceEntity.builder().slug(slug).build());
        service.setTitle(title);
        service.setShortDescription(description);
        service.setDescription(description + " E-CNC pairs design intent with machining strategy to reduce risk and improve launch confidence.");
        service.setMetaTitle(title + " | E-CNC");
        service.setMetaDescription(description);
        service.setImageUrl(imageUrl);
        service.setShowInNavigation(showInNavigation);
        service.setNavigationOrder(navigationOrder);
        serviceRepository.save(service);
    }

    private void upsertClient(String name, String summary, String websiteUrl) {
        String slug = name.toLowerCase().replace(" ", "-");
        if (clientRepository.existsBySlug(slug)) {
            return;
        }
        clientRepository.save(client(name, summary, websiteUrl));
    }

    private Page page(String slug, String title, String content, String heroImageUrl) {
        return Page.builder()
            .slug(slug)
            .title(title)
            .content(content)
            .metaTitle(title + " | E-CNC")
            .metaDescription(content)
            .heroImageUrl(heroImageUrl)
            .build();
    }

    private ServiceEntity service(String slug, String title, String description, String imageUrl) {
        return ServiceEntity.builder()
            .slug(slug)
            .title(title)
            .shortDescription(description)
            .description(description + " E-CNC pairs design intent with machining strategy to reduce risk and improve launch confidence.")
            .metaTitle(title + " | E-CNC")
            .metaDescription(description)
            .imageUrl(imageUrl)
            .build();
    }

    private Client client(String name, String summary, String websiteUrl) {
        return Client.builder()
            .name(name)
            .slug(name.toLowerCase().replace(" ", "-"))
            .logoUrl("https://dummyimage.com/240x120/0f172a/ffffff&text=" + name.replace(" ", "+"))
            .websiteUrl(websiteUrl)
            .summary(summary)
            .build();
    }

    private QA qa(String question, String answer) {
        return QA.builder().question(question).answer(answer).displayOrder(0).build();
    }

    private String photo(int index) {
        return String.format("/images/cnc/photos/cnc-photo-%02d.jpg", index);
    }

    private String inquiryTypeByIndex(int index) {
        String[] types = {"SERVICE_REQUEST", "SERVICE_DISCOVERY", "COMPANY_INFO", "PARTNERSHIP", "OTHER"};
        return types[index % types.length];
    }
}

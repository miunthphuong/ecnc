package com.ecnc.website.config;

import com.ecnc.website.entity.BlogPost;
import com.ecnc.website.entity.Category;
import com.ecnc.website.entity.Client;
import com.ecnc.website.entity.Contact;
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
import com.ecnc.website.repository.PageRepository;
import com.ecnc.website.repository.PortfolioRepository;
import com.ecnc.website.repository.QARepository;
import com.ecnc.website.repository.ServiceRepository;
import com.ecnc.website.repository.UserRepository;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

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
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner seedDatabase() {
        return args -> {
            seedUsers();
            seedPages();
            seedServices();
            seedBlog();
            seedPortfolio();
            seedClients();
            seedQa();
            seedContact();
        };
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
            "about-us",
            "About Us",
            "E-CNC combines engineering rigor with dependable CNC milling execution for industrial parts, fixtures, and repeatable production programs.",
            cncImage("cnc milling machine shop", 11)
        );
        upsertPage(
            "why-e-cnc",
            "Why E-CNC",
            "We balance technical investigation, transparent communication, and process stability to reduce risk from prototype to release.",
            cncImage("cnc spindle cutting metal", 12)
        );
        upsertPage(
            "expertise",
            "Our Expertise",
            "From complex prototypes to recurring orders, our team supports tight-tolerance milling requirements across industrial sectors.",
            cncImage("precision machining toolpath", 13)
        );
        upsertPage(
            "experience",
            "Experience",
            "Our production record includes machined housings, automation components, tooling plates, and assembly-critical precision parts.",
            cncImage("machined aluminum component", 14)
        );
    }

    private void seedServices() {
        upsertService(
            "new-product-development",
            "New Product Development",
            "Rapid path from concept intent to machined validation parts.",
            cncImage("cad cam cnc milling", 21)
        );
        upsertService(
            "engineering-investigation",
            "Engineering Investigation",
            "Detailed manufacturability review, fixture strategy, and process planning.",
            cncImage("engineer inspection machined part", 22)
        );
        upsertService(
            "production",
            "Production",
            "Reliable CNC milling capacity for low-volume and recurring production orders.",
            cncImage("cnc production line machine", 23)
        );
        upsertService(
            "precision-fixturing",
            "Precision Fixturing",
            "Fixture and workholding design to improve setup repeatability and positional consistency.",
            cncImage("cnc fixture workholding", 24)
        );
        upsertService(
            "dfm-review",
            "DFM Review",
            "Design-for-manufacturing guidance to reduce machining risk and stabilize cycle time.",
            cncImage("design for manufacturing workshop", 25)
        );
        upsertService(
            "tight-tolerance-milling",
            "Tight-Tolerance Milling",
            "Precision milling workflows for geometry that demands strict dimensional control.",
            cncImage("precision cnc closeup tool", 26)
        );
        upsertService(
            "surface-finishing-support",
            "Surface Finishing Support",
            "Integrated support for deburring, post-machining finishing, and handoff requirements.",
            cncImage("metal finishing machined part", 27)
        );
        upsertService(
            "inspection-documentation",
            "Inspection Documentation",
            "Structured FAI and dimensional reporting aligned with customer quality expectations.",
            cncImage("cmm inspection quality control", 28)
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
            cncImage("cnc milling machine", 101),
            cncImage("machining center operator", 102),
            cncImage("aluminum milling cutting tool", 103),
            cncImage("workholding vise cnc", 104),
            cncImage("prototype machining workshop", 105),
            cncImage("pocket milling closeup", 106),
            cncImage("first article inspection machined", 107),
            cncImage("thin wall machined component", 108),
            cncImage("engineering drawing cnc", 109),
            cncImage("cnc coolant tool wear", 110),
            cncImage("dimensional inspection cmm", 111),
            cncImage("cad cam manufacturing", 112)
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
            cncImage("cnc machining housing", 201),
            cncImage("precision milled part", 202),
            cncImage("cnc workpiece metal", 203),
            cncImage("machining center spindle", 204),
            cncImage("industrial milling fixture", 205),
            cncImage("complex machined component", 206),
            cncImage("cnc production workshop", 207),
            cncImage("precision engineering machining", 208)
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
                    cncImage("cnc detail cutting tool", 300 + index),
                    cncImage("machined surface quality", 400 + index)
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

    private void upsertPage(String slug, String title, String content, String heroImageUrl) {
        Page page = pageRepository.findBySlug(slug).orElseGet(() -> Page.builder().slug(slug).build());
        page.setTitle(title);
        page.setContent(content);
        page.setMetaTitle(title + " | E-CNC");
        page.setMetaDescription(content);
        page.setHeroImageUrl(heroImageUrl);
        pageRepository.save(page);
    }

    private void upsertService(String slug, String title, String description, String imageUrl) {
        ServiceEntity service = serviceRepository.findBySlug(slug).orElseGet(() -> ServiceEntity.builder().slug(slug).build());
        service.setTitle(title);
        service.setShortDescription(description);
        service.setDescription(description + " E-CNC pairs design intent with machining strategy to reduce risk and improve launch confidence.");
        service.setMetaTitle(title + " | E-CNC");
        service.setMetaDescription(description);
        service.setImageUrl(imageUrl);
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

    private String cncImage(String keywords, int seed) {
        int index = Math.floorMod(seed, 24) + 1;
        return String.format("/images/cnc/photos/cnc-photo-%02d.jpg", index);
    }
}

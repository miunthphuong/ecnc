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
import java.util.List;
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
        if (pageRepository.count() > 0) {
            return;
        }
        pageRepository.saveAll(List.of(
            page("about-us", "About Us", "E-CNC combines design rigor with dependable CNC milling execution for industrial parts and repeatable production."),
            page("why-e-cnc", "Why E-CNC", "We balance engineering investigation, responsive collaboration, and tight manufacturing tolerances for every engagement."),
            page("expertise", "Our Expertise", "From complex prototypes to repeatable production runs, our team supports demanding milling requirements across sectors."),
            page("experience", "Experience", "Our production experience covers fixtures, machined housings, tooling components, and custom industrial assemblies.")
        ));
    }

    private void seedServices() {
        if (serviceRepository.count() > 0) {
            return;
        }
        serviceRepository.saveAll(List.of(
            service("new-product-development", "New Product Development", "Rapid path from concept to machined validation parts."),
            service("engineering-investigation", "Engineering Investigation", "Detailed manufacturability review, fixture strategy, and process planning."),
            service("production", "Production", "Reliable CNC milling capacity for low-volume and recurring production orders.")
        ));
    }

    private void seedBlog() {
        if (blogPostRepository.count() > 0) {
            return;
        }
        Category category = categoryRepository.findBySlug("insights")
            .orElseGet(() -> categoryRepository.save(Category.builder().name("Insights").slug("insights").build()));
        for (int index = 1; index <= 5; index++) {
            blogPostRepository.save(BlogPost.builder()
                .title("CNC Milling Insight " + index)
                .slug("cnc-milling-insight-" + index)
                .excerpt("Practical shop-floor guidance for improving part quality, speed, and consistency.")
                .content("This sample blog post explains how E-CNC approaches process planning, tolerance control, and production readiness for demanding machined parts.")
                .coverImageUrl("https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80")
                .metaTitle("CNC Milling Insight " + index)
                .metaDescription("Sample blog content for the E-CNC CMS.")
                .publishedAt(Instant.now().minusSeconds(index * 86400L))
                .category(category)
                .build());
        }
    }

    private void seedPortfolio() {
        if (portfolioRepository.count() > 0) {
            return;
        }
        for (int index = 1; index <= 3; index++) {
            Portfolio portfolio = Portfolio.builder()
                .title("Precision Housing Project " + index)
                .slug("precision-housing-project-" + index)
                .description("A representative sample of multi-stage CNC milling work delivered for industrial equipment programs.")
                .challengeSummary("Tight tolerances, repeatable datum control, and short turnaround were required.")
                .solutionSummary("We developed a stable setup strategy and validated the process through first article inspection.")
                .coverImageUrl("https://images.unsplash.com/photo-1565437744149-1ba1a6b6d7f9?auto=format&fit=crop&w=1200&q=80")
                .metaTitle("Precision Housing Project " + index)
                .metaDescription("Sample portfolio item for E-CNC.")
                .build();
            portfolio.getImages().add(PortfolioImage.builder()
                .imageUrl("https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=1200&q=80")
                .altText("Machined component view")
                .portfolio(portfolio)
                .build());
            portfolioRepository.save(portfolio);
        }
    }

    private void seedClients() {
        if (clientRepository.count() > 0) {
            return;
        }
        clientRepository.saveAll(List.of(
            client("Apex Motion"),
            client("Northline Systems"),
            client("Forge Industrial")
        ));
    }

    private void seedQa() {
        if (qaRepository.count() > 0) {
            return;
        }
        qaRepository.saveAll(List.of(
            QA.builder().question("What materials do you machine?").answer("We support aluminum, steel, stainless, engineering plastics, and selected specialty materials.").displayOrder(1).build(),
            QA.builder().question("Do you support prototypes and production?").answer("Yes. We handle early validation work and recurring production with the same process discipline.").displayOrder(2).build(),
            QA.builder().question("Can you assist with manufacturability review?").answer("Yes. Engineering investigation is a core service and helps reduce risk before production release.").displayOrder(3).build()
        ));
    }

    private void seedContact() {
        if (contactRepository.count() > 0) {
            return;
        }
        contactRepository.save(Contact.builder()
            .email("contact@e-cnc.com")
            .phone("+1 (555) 210-4400")
            .address("125 Industrial Way, Irvine, CA")
            .workingHours("Mon - Fri, 08:00 - 18:00")
            .mapEmbedUrl("https://maps.google.com")
            .build());
    }

    private Page page(String slug, String title, String content) {
        return Page.builder()
            .slug(slug)
            .title(title)
            .content(content)
            .metaTitle(title + " | E-CNC")
            .metaDescription(content)
            .heroImageUrl("https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80")
            .build();
    }

    private ServiceEntity service(String slug, String title, String description) {
        return ServiceEntity.builder()
            .slug(slug)
            .title(title)
            .shortDescription(description)
            .description(description + " E-CNC pairs design intent with machining strategy to reduce risk and improve launch confidence.")
            .metaTitle(title + " | E-CNC")
            .metaDescription(description)
            .imageUrl("https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?auto=format&fit=crop&w=1200&q=80")
            .build();
    }

    private Client client(String name) {
        return Client.builder()
            .name(name)
            .slug(name.toLowerCase().replace(" ", "-"))
            .logoUrl("https://dummyimage.com/240x120/0f172a/ffffff&text=" + name.replace(" ", "+"))
            .websiteUrl("https://example.com")
            .summary("Trusted manufacturing partner for demanding machined components.")
            .build();
    }
}

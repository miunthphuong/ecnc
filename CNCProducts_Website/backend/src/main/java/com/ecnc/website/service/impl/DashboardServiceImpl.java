package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.DashboardResponse;
import com.ecnc.website.repository.BlogPostRepository;
import com.ecnc.website.repository.ClientRepository;
import com.ecnc.website.repository.PageRepository;
import com.ecnc.website.repository.PortfolioRepository;
import com.ecnc.website.repository.QARepository;
import com.ecnc.website.repository.ServiceRepository;
import com.ecnc.website.repository.UserRepository;
import com.ecnc.website.service.DashboardService;
import com.ecnc.website.service.SystemSettingsService;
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
    private final SystemSettingsService systemSettingsService;

    @Override
    public DashboardResponse getOverview() {
        var emailSnapshot = systemSettingsService.getEmailSettingsSnapshot();
        boolean smtpConfigured = emailSnapshot.smtpHost() != null
            && emailSnapshot.smtpPort() != null
            && emailSnapshot.smtpFromEmail() != null
            && (!emailSnapshot.smtpAuthEnabled() || (emailSnapshot.smtpUsername() != null && emailSnapshot.smtpPassword() != null));
        return DashboardResponse.builder()
            .pages(pageRepository.count())
            .services(serviceRepository.count())
            .portfolioItems(portfolioRepository.count())
            .blogPosts(blogPostRepository.count())
            .clients(clientRepository.count())
            .qaItems(qaRepository.count())
            .users(userRepository.count())
            .emailEnabled(emailSnapshot.emailEnabled())
            .smtpConfigured(smtpConfigured)
            .contactNotificationEnabled(emailSnapshot.contactNotificationEnabled())
            .contactAutoReplyEnabled(emailSnapshot.contactAutoReplyEnabled())
            .build();
    }
}

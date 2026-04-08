package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.NavigationGroupResponse;
import com.ecnc.website.dto.content.NavigationItemResponse;
import com.ecnc.website.entity.NavigationSection;
import com.ecnc.website.service.NavigationService;
import com.ecnc.website.service.PageService;
import com.ecnc.website.service.ServiceCatalogService;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NavigationServiceImpl implements NavigationService {

    private final PageService pageService;
    private final ServiceCatalogService serviceCatalogService;

    @Override
    public List<NavigationGroupResponse> getPublicNavigation() {
        List<NavigationItemResponse> companyItems = new ArrayList<>(pageService.findNavigationPages(NavigationSection.COMPANY).stream()
            .map(page -> NavigationItemResponse.builder()
                .label(page.getTitle())
                .path("/company/" + page.getSlug())
                .build())
            .toList());
        companyItems.add(NavigationItemResponse.builder().label("Clients").path("/company/clients").build());
        companyItems.add(NavigationItemResponse.builder().label("Q&A").path("/company/qa").build());

        List<NavigationItemResponse> serviceItems = serviceCatalogService.findNavigationServices().stream()
            .map(service -> NavigationItemResponse.builder()
                .label(service.getTitle())
                .path("/services/" + service.getSlug())
                .build())
            .toList();

        List<NavigationItemResponse> workItems = new ArrayList<>(pageService.findNavigationPages(NavigationSection.WORK).stream()
            .map(page -> NavigationItemResponse.builder()
                .label(page.getTitle())
                .path("/work/" + page.getSlug())
                .build())
            .toList());
        workItems.add(NavigationItemResponse.builder().label("Portfolio").path("/work/portfolio").build());

        return List.of(
            NavigationGroupResponse.builder()
                .key("company")
                .label("Company")
                .path("/company/about-us")
                .items(companyItems)
                .build(),
            NavigationGroupResponse.builder()
                .key("services")
                .label("Services")
                .path("/services")
                .items(serviceItems)
                .build(),
            NavigationGroupResponse.builder()
                .key("our-work")
                .label("Our Work")
                .path("/work/portfolio")
                .items(workItems)
                .build()
        );
    }
}
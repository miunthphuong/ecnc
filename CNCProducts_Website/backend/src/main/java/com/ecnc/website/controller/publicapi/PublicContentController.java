package com.ecnc.website.controller.publicapi;

import com.ecnc.website.dto.common.ApiResponse;
import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.BlogPostResponse;
import com.ecnc.website.dto.content.ClientResponse;
import com.ecnc.website.dto.content.ContactResponse;
import com.ecnc.website.dto.content.ContactSubmissionRequest;
import com.ecnc.website.dto.content.ContactSubmissionResponse;
import com.ecnc.website.dto.content.ContactTypeResponse;
import com.ecnc.website.dto.content.NavigationGroupResponse;
import com.ecnc.website.dto.content.PageResponse;
import com.ecnc.website.dto.content.PortfolioResponse;
import com.ecnc.website.dto.content.QAResponse;
import com.ecnc.website.dto.content.ServiceResponse;
import com.ecnc.website.service.BlogPostService;
import com.ecnc.website.service.ClientService;
import com.ecnc.website.service.ContactService;
import com.ecnc.website.service.ContactSubmissionService;
import com.ecnc.website.service.ContactTypeService;
import com.ecnc.website.service.NavigationService;
import com.ecnc.website.service.PageService;
import com.ecnc.website.service.PortfolioService;
import com.ecnc.website.service.QAService;
import com.ecnc.website.service.ServiceCatalogService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/public")
public class PublicContentController {

    private final PageService pageService;
    private final NavigationService navigationService;
    private final ServiceCatalogService serviceCatalogService;
    private final PortfolioService portfolioService;
    private final BlogPostService blogPostService;
    private final ClientService clientService;
    private final QAService qaService;
    private final ContactService contactService;
    private final ContactSubmissionService contactSubmissionService;
    private final ContactTypeService contactTypeService;

    @GetMapping("/pages/{slug}")
    public ApiResponse<PageResponse> getPage(@PathVariable String slug) {
        return ApiResponse.success(pageService.findBySlug(slug));
    }

    @GetMapping("/navigation")
    public ApiResponse<List<NavigationGroupResponse>> getNavigation() {
        return ApiResponse.success(navigationService.getPublicNavigation());
    }

    @GetMapping("/services")
    public ApiResponse<List<ServiceResponse>> getServices() {
        return ApiResponse.success(serviceCatalogService.findAll());
    }

    @GetMapping("/services/{slug}")
    public ApiResponse<ServiceResponse> getService(@PathVariable String slug) {
        return ApiResponse.success(serviceCatalogService.findBySlug(slug));
    }

    @GetMapping("/portfolio")
    public ApiResponse<PagedResponse<PortfolioResponse>> getPortfolio(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "6") int size
    ) {
        return ApiResponse.success(portfolioService.findAll(page, size));
    }

    @GetMapping("/portfolio/{slug}")
    public ApiResponse<PortfolioResponse> getPortfolioItem(@PathVariable String slug) {
        return ApiResponse.success(portfolioService.findBySlug(slug));
    }

    @GetMapping("/blog")
    public ApiResponse<PagedResponse<BlogPostResponse>> getBlog(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "6") int size
    ) {
        return ApiResponse.success(blogPostService.findAll(page, size));
    }

    @GetMapping("/blog/{slug}")
    public ApiResponse<BlogPostResponse> getBlogPost(@PathVariable String slug) {
        return ApiResponse.success(blogPostService.findBySlug(slug));
    }

    @GetMapping("/clients")
    public ApiResponse<List<ClientResponse>> getClients() {
        return ApiResponse.success(clientService.findAll());
    }

    @GetMapping("/qa")
    public ApiResponse<List<QAResponse>> getQa() {
        return ApiResponse.success(qaService.findAll());
    }

    @GetMapping("/contacts")
    public ApiResponse<List<ContactResponse>> getContacts() {
        return ApiResponse.success(contactService.findAll());
    }

    @GetMapping("/contact-types")
    public ApiResponse<List<ContactTypeResponse>> getActiveContactTypes() {
        return ApiResponse.success(contactTypeService.findActive());
    }

    @PostMapping("/contact-submissions")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ContactSubmissionResponse> submitContact(@Valid @RequestBody ContactSubmissionRequest request) {
        return ApiResponse.success(contactSubmissionService.submit(request), "Your message has been received. We will get back to you shortly.");
    }
}

package com.ecnc.website.controller.admin;

import com.ecnc.website.dto.common.ApiResponse;
import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.BlogPostRequest;
import com.ecnc.website.dto.content.BlogPostResponse;
import com.ecnc.website.dto.content.CategoryRequest;
import com.ecnc.website.dto.content.CategoryResponse;
import com.ecnc.website.dto.content.ClientRequest;
import com.ecnc.website.dto.content.ClientResponse;
import com.ecnc.website.dto.content.ContactRequest;
import com.ecnc.website.dto.content.ContactResponse;
import com.ecnc.website.dto.content.ContactSubmissionResponse;
import com.ecnc.website.dto.content.ContactSubmissionReplyRequest;
import com.ecnc.website.dto.content.ContactTypeRequest;
import com.ecnc.website.dto.content.ContactTypeResponse;
import com.ecnc.website.dto.content.CustomerRequest;
import com.ecnc.website.dto.content.CustomerResponse;
import com.ecnc.website.dto.content.EmailDispatchLogResponse;
import com.ecnc.website.dto.content.PageRequest;
import com.ecnc.website.dto.content.PageResponse;
import com.ecnc.website.dto.content.PortfolioRequest;
import com.ecnc.website.dto.content.PortfolioResponse;
import com.ecnc.website.dto.content.QARequest;
import com.ecnc.website.dto.content.QAResponse;
import com.ecnc.website.dto.content.ServiceRequest;
import com.ecnc.website.dto.content.ServiceResponse;
import com.ecnc.website.dto.content.UserRequest;
import com.ecnc.website.dto.content.UserResponse;
import com.ecnc.website.service.BlogPostService;
import com.ecnc.website.service.CategoryService;
import com.ecnc.website.service.ClientService;
import com.ecnc.website.service.ContactService;
import com.ecnc.website.service.ContactSubmissionService;
import com.ecnc.website.service.ContactTypeService;
import com.ecnc.website.service.CustomerService;
import com.ecnc.website.service.PageService;
import com.ecnc.website.service.PortfolioService;
import com.ecnc.website.service.QAService;
import com.ecnc.website.service.ServiceCatalogService;
import com.ecnc.website.service.UserService;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.jdbc.core.JdbcTemplate;
import java.util.Map;
import com.ecnc.website.exception.ResourceNotFoundException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin")
public class AdminContentController {

    private static final Map<String, String> RESOURCE_TABLE_MAP = Map.ofEntries(
        Map.entry("pages", "pages"),
        Map.entry("services", "services"),
        Map.entry("blog-posts", "blog_posts"),
        Map.entry("portfolio-items", "portfolios"),
        Map.entry("clients", "clients"),
        Map.entry("customers", "customers"),
        Map.entry("qa", "qa_items"),
        Map.entry("categories", "categories"),
        Map.entry("contact-types", "contact_types")
    );

    private final UserService userService;
    private final PageService pageService;
    private final ServiceCatalogService serviceCatalogService;
    private final CategoryService categoryService;
    private final BlogPostService blogPostService;
    private final PortfolioService portfolioService;
    private final ClientService clientService;
    private final QAService qaService;
    private final ContactService contactService;
    private final ContactSubmissionService contactSubmissionService;
    private final ContactTypeService contactTypeService;
    private final CustomerService customerService;
    private final JdbcTemplate jdbcTemplate;

    @PatchMapping("/{resource}/{id}/active")
    public ApiResponse<Void> toggleActive(@PathVariable String resource, @PathVariable Long id) {
        String table = RESOURCE_TABLE_MAP.get(resource);
        if (table == null) {
            throw new ResourceNotFoundException("Resource not found: " + resource);
        }
        int updated = jdbcTemplate.update(
            "UPDATE " + table + " SET active = NOT active WHERE id = ? AND deleted = false", id);
        if (updated == 0) {
            throw new ResourceNotFoundException("Record not found: " + id);
        }
        return ApiResponse.success(null, "Active status toggled");
    }

    @GetMapping("/users")
    public ApiResponse<List<UserResponse>> getUsers() {
        return ApiResponse.success(userService.findAll());
    }

    @GetMapping("/users/{id}")
    public ApiResponse<UserResponse> getUser(@PathVariable Long id) {
        return ApiResponse.success(userService.findById(id));
    }

    @PostMapping("/users")
    public ApiResponse<UserResponse> createUser(@Valid @RequestBody UserRequest request) {
        return ApiResponse.success(userService.create(request), "User created successfully");
    }

    @PutMapping("/users/{id}")
    public ApiResponse<UserResponse> updateUser(@PathVariable Long id, @Valid @RequestBody UserRequest request) {
        return ApiResponse.success(userService.update(id, request), "User updated successfully");
    }

    @DeleteMapping("/users/{id}")
    public ApiResponse<Void> deleteUser(@PathVariable Long id) {
        userService.delete(id);
        return ApiResponse.success(null, "User deleted successfully");
    }

    @GetMapping("/pages")
    public ApiResponse<List<PageResponse>> getPages() {
        return ApiResponse.success(pageService.findAll());
    }

    @GetMapping("/pages/{id}")
    public ApiResponse<PageResponse> getPage(@PathVariable Long id) {
        return ApiResponse.success(pageService.findById(id));
    }

    @PostMapping("/pages")
    public ApiResponse<PageResponse> createPage(@Valid @RequestBody PageRequest request) {
        return ApiResponse.success(pageService.create(request), "Page created successfully");
    }

    @PutMapping("/pages/{id}")
    public ApiResponse<PageResponse> updatePage(@PathVariable Long id, @Valid @RequestBody PageRequest request) {
        return ApiResponse.success(pageService.update(id, request), "Page updated successfully");
    }

    @DeleteMapping("/pages/{id}")
    public ApiResponse<Void> deletePage(@PathVariable Long id) {
        pageService.delete(id);
        return ApiResponse.success(null, "Page deleted successfully");
    }

    @GetMapping("/services")
    public ApiResponse<List<ServiceResponse>> getServices() {
        return ApiResponse.success(serviceCatalogService.findAll());
    }

    @GetMapping("/services/{id}")
    public ApiResponse<ServiceResponse> getService(@PathVariable Long id) {
        return ApiResponse.success(serviceCatalogService.findById(id));
    }

    @PostMapping("/services")
    public ApiResponse<ServiceResponse> createService(@Valid @RequestBody ServiceRequest request) {
        return ApiResponse.success(serviceCatalogService.create(request), "Service created successfully");
    }

    @PutMapping("/services/{id}")
    public ApiResponse<ServiceResponse> updateService(@PathVariable Long id, @Valid @RequestBody ServiceRequest request) {
        return ApiResponse.success(serviceCatalogService.update(id, request), "Service updated successfully");
    }

    @DeleteMapping("/services/{id}")
    public ApiResponse<Void> deleteService(@PathVariable Long id) {
        serviceCatalogService.delete(id);
        return ApiResponse.success(null, "Service deleted successfully");
    }

    @GetMapping("/categories")
    public ApiResponse<List<CategoryResponse>> getCategories() {
        return ApiResponse.success(categoryService.findAll());
    }

    @GetMapping("/categories/{id}")
    public ApiResponse<CategoryResponse> getCategory(@PathVariable Long id) {
        return ApiResponse.success(categoryService.findById(id));
    }

    @PostMapping("/categories")
    public ApiResponse<CategoryResponse> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ApiResponse.success(categoryService.create(request), "Category created successfully");
    }

    @PutMapping("/categories/{id}")
    public ApiResponse<CategoryResponse> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return ApiResponse.success(categoryService.update(id, request), "Category updated successfully");
    }

    @DeleteMapping("/categories/{id}")
    public ApiResponse<Void> deleteCategory(@PathVariable Long id) {
        categoryService.delete(id);
        return ApiResponse.success(null, "Category deleted successfully");
    }

    @GetMapping("/blog-posts")
    public ApiResponse<PagedResponse<BlogPostResponse>> getBlogPosts(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ApiResponse.success(blogPostService.findAll(page, size));
    }

    @GetMapping("/blog-posts/{id}")
    public ApiResponse<BlogPostResponse> getBlogPost(@PathVariable Long id) {
        return ApiResponse.success(blogPostService.findById(id));
    }

    @PostMapping("/blog-posts")
    public ApiResponse<BlogPostResponse> createBlogPost(@Valid @RequestBody BlogPostRequest request) {
        return ApiResponse.success(blogPostService.create(request), "Blog post created successfully");
    }

    @PutMapping("/blog-posts/{id}")
    public ApiResponse<BlogPostResponse> updateBlogPost(@PathVariable Long id, @Valid @RequestBody BlogPostRequest request) {
        return ApiResponse.success(blogPostService.update(id, request), "Blog post updated successfully");
    }

    @DeleteMapping("/blog-posts/{id}")
    public ApiResponse<Void> deleteBlogPost(@PathVariable Long id) {
        blogPostService.delete(id);
        return ApiResponse.success(null, "Blog post deleted successfully");
    }

    @GetMapping("/portfolio-items")
    public ApiResponse<PagedResponse<PortfolioResponse>> getPortfolioItems(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ApiResponse.success(portfolioService.findAll(page, size));
    }

    @GetMapping("/portfolio-items/{id}")
    public ApiResponse<PortfolioResponse> getPortfolioItem(@PathVariable Long id) {
        return ApiResponse.success(portfolioService.findById(id));
    }

    @PostMapping("/portfolio-items")
    public ApiResponse<PortfolioResponse> createPortfolioItem(@Valid @RequestBody PortfolioRequest request) {
        return ApiResponse.success(portfolioService.create(request), "Portfolio item created successfully");
    }

    @PutMapping("/portfolio-items/{id}")
    public ApiResponse<PortfolioResponse> updatePortfolioItem(@PathVariable Long id, @Valid @RequestBody PortfolioRequest request) {
        return ApiResponse.success(portfolioService.update(id, request), "Portfolio item updated successfully");
    }

    @DeleteMapping("/portfolio-items/{id}")
    public ApiResponse<Void> deletePortfolioItem(@PathVariable Long id) {
        portfolioService.delete(id);
        return ApiResponse.success(null, "Portfolio item deleted successfully");
    }

    @GetMapping("/clients")
    public ApiResponse<List<ClientResponse>> getClients() {
        return ApiResponse.success(clientService.findAll());
    }

    @GetMapping("/clients/{id}")
    public ApiResponse<ClientResponse> getClient(@PathVariable Long id) {
        return ApiResponse.success(clientService.findById(id));
    }

    @PostMapping("/clients")
    public ApiResponse<ClientResponse> createClient(@Valid @RequestBody ClientRequest request) {
        return ApiResponse.success(clientService.create(request), "Client created successfully");
    }

    @PutMapping("/clients/{id}")
    public ApiResponse<ClientResponse> updateClient(@PathVariable Long id, @Valid @RequestBody ClientRequest request) {
        return ApiResponse.success(clientService.update(id, request), "Client updated successfully");
    }

    @DeleteMapping("/clients/{id}")
    public ApiResponse<Void> deleteClient(@PathVariable Long id) {
        clientService.delete(id);
        return ApiResponse.success(null, "Client deleted successfully");
    }

    @GetMapping("/qa")
    public ApiResponse<List<QAResponse>> getQaItems() {
        return ApiResponse.success(qaService.findAll());
    }

    @GetMapping("/qa/{id}")
    public ApiResponse<QAResponse> getQaItem(@PathVariable Long id) {
        return ApiResponse.success(qaService.findById(id));
    }

    @PostMapping("/qa")
    public ApiResponse<QAResponse> createQaItem(@Valid @RequestBody QARequest request) {
        return ApiResponse.success(qaService.create(request), "QA item created successfully");
    }

    @PutMapping("/qa/{id}")
    public ApiResponse<QAResponse> updateQaItem(@PathVariable Long id, @Valid @RequestBody QARequest request) {
        return ApiResponse.success(qaService.update(id, request), "QA item updated successfully");
    }

    @DeleteMapping("/qa/{id}")
    public ApiResponse<Void> deleteQaItem(@PathVariable Long id) {
        qaService.delete(id);
        return ApiResponse.success(null, "QA item deleted successfully");
    }

    @GetMapping("/contacts")
    public ApiResponse<List<ContactResponse>> getContacts() {
        return ApiResponse.success(contactService.findAll());
    }

    @GetMapping("/contacts/{id}")
    public ApiResponse<ContactResponse> getContact(@PathVariable Long id) {
        return ApiResponse.success(contactService.findById(id));
    }

    @PostMapping("/contacts")
    public ApiResponse<ContactResponse> createContact(@Valid @RequestBody ContactRequest request) {
        return ApiResponse.success(contactService.create(request), "Contact created successfully");
    }

    @PutMapping("/contacts/{id}")
    public ApiResponse<ContactResponse> updateContact(@PathVariable Long id, @Valid @RequestBody ContactRequest request) {
        return ApiResponse.success(contactService.update(id, request), "Contact updated successfully");
    }

    @DeleteMapping("/contacts/{id}")
    public ApiResponse<Void> deleteContact(@PathVariable Long id) {
        contactService.delete(id);
        return ApiResponse.success(null, "Contact deleted successfully");
    }

    @GetMapping("/customers")
    public ApiResponse<List<CustomerResponse>> getCustomers() {
        return ApiResponse.success(customerService.findAll());
    }

    @GetMapping("/customers/{id}")
    public ApiResponse<CustomerResponse> getCustomer(@PathVariable Long id) {
        return ApiResponse.success(customerService.findById(id));
    }

    @PostMapping("/customers")
    public ApiResponse<CustomerResponse> createCustomer(@Valid @RequestBody CustomerRequest request) {
        return ApiResponse.success(customerService.create(request), "Customer created successfully");
    }

    @PutMapping("/customers/{id}")
    public ApiResponse<CustomerResponse> updateCustomer(@PathVariable Long id, @Valid @RequestBody CustomerRequest request) {
        return ApiResponse.success(customerService.update(id, request), "Customer updated successfully");
    }

    @DeleteMapping("/customers/{id}")
    public ApiResponse<Void> deleteCustomer(@PathVariable Long id) {
        customerService.delete(id);
        return ApiResponse.success(null, "Customer deleted successfully");
    }

    @PostMapping("/customers/{id}/email")
    public ApiResponse<Void> sendEmailToCustomer(
        @PathVariable Long id,
        @Valid @RequestBody ContactSubmissionReplyRequest request
    ) {
        customerService.sendEmail(id, request);
        return ApiResponse.success(null, "Email sent successfully");
    }

    @GetMapping("/contact-types")
    public ApiResponse<List<ContactTypeResponse>> getContactTypes() {
        return ApiResponse.success(contactTypeService.findAll());
    }

    @GetMapping("/contact-types/{id}")
    public ApiResponse<ContactTypeResponse> getContactType(@PathVariable Long id) {
        return ApiResponse.success(contactTypeService.findById(id));
    }

    @PostMapping("/contact-types")
    public ApiResponse<ContactTypeResponse> createContactType(@Valid @RequestBody ContactTypeRequest request) {
        return ApiResponse.success(contactTypeService.create(request), "Contact type created successfully");
    }

    @PutMapping("/contact-types/{id}")
    public ApiResponse<ContactTypeResponse> updateContactType(@PathVariable Long id, @Valid @RequestBody ContactTypeRequest request) {
        return ApiResponse.success(contactTypeService.update(id, request), "Contact type updated successfully");
    }

    @DeleteMapping("/contact-types/{id}")
    public ApiResponse<Void> deleteContactType(@PathVariable Long id) {
        contactTypeService.delete(id);
        return ApiResponse.success(null, "Contact type deleted successfully");
    }

    @GetMapping("/contact-submissions")
    public ApiResponse<PagedResponse<ContactSubmissionResponse>> getContactSubmissions(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) Boolean read,
        @RequestParam(required = false) String inquiryType,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant to
    ) {
        return ApiResponse.success(contactSubmissionService.findAll(page, size, q, read, inquiryType, from, to));
    }

    @PutMapping("/contact-submissions/{id}/read")
    public ApiResponse<ContactSubmissionResponse> markSubmissionRead(@PathVariable Long id) {
        return ApiResponse.success(contactSubmissionService.markRead(id), "Submission marked as read");
    }

    @PostMapping("/contact-submissions/{id}/reply")
    public ApiResponse<ContactSubmissionResponse> replyToSubmission(
        @PathVariable Long id,
        @Valid @RequestBody ContactSubmissionReplyRequest request
    ) {
        return ApiResponse.success(contactSubmissionService.reply(id, request), "Reply email sent successfully");
    }

    @GetMapping("/contact-submissions/{id}/replies")
    public ApiResponse<List<EmailDispatchLogResponse>> getSubmissionReplies(
        @PathVariable Long id,
        @RequestParam(defaultValue = "5") int size
    ) {
        return ApiResponse.success(contactSubmissionService.getReplyLogs(id, size));
    }

    @DeleteMapping("/contact-submissions/{id}")
    public ApiResponse<Void> deleteSubmission(@PathVariable Long id) {
        contactSubmissionService.delete(id);
        return ApiResponse.success(null, "Submission deleted successfully");
    }
}

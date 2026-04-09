package com.ecnc.website.service;

import com.ecnc.website.dto.content.CustomerRequest;
import com.ecnc.website.dto.content.CustomerResponse;
import com.ecnc.website.entity.ContactSubmission;
import java.util.List;

public interface CustomerService {
    List<CustomerResponse> findAll();
    CustomerResponse findById(Long id);
    CustomerResponse create(CustomerRequest request);
    CustomerResponse update(Long id, CustomerRequest request);
    void delete(Long id);
    void upsertFromContactSubmission(ContactSubmission submission);
}

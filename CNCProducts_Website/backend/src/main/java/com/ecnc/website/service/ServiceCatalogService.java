package com.ecnc.website.service;

import com.ecnc.website.dto.content.ServiceRequest;
import com.ecnc.website.dto.content.ServiceResponse;
import java.util.List;

public interface ServiceCatalogService {
    List<ServiceResponse> findAll();
    List<ServiceResponse> findNavigationServices();
    ServiceResponse findById(Long id);
    ServiceResponse findBySlug(String slug);
    ServiceResponse create(ServiceRequest request);
    ServiceResponse update(Long id, ServiceRequest request);
    void delete(Long id);
}

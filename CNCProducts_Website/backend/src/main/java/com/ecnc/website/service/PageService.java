package com.ecnc.website.service;

import com.ecnc.website.dto.content.PageRequest;
import com.ecnc.website.dto.content.PageResponse;
import java.util.List;

public interface PageService {
    List<PageResponse> findAll();
    PageResponse findById(Long id);
    PageResponse findBySlug(String slug);
    PageResponse create(PageRequest request);
    PageResponse update(Long id, PageRequest request);
    void delete(Long id);
}

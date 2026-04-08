package com.ecnc.website.service;

import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.PortfolioRequest;
import com.ecnc.website.dto.content.PortfolioResponse;

public interface PortfolioService {
    PagedResponse<PortfolioResponse> findAll(int page, int size);
    PortfolioResponse findById(Long id);
    PortfolioResponse findBySlug(String slug);
    PortfolioResponse create(PortfolioRequest request);
    PortfolioResponse update(Long id, PortfolioRequest request);
    void delete(Long id);
}

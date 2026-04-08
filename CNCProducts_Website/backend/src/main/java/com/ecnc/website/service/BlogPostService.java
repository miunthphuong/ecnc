package com.ecnc.website.service;

import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.BlogPostRequest;
import com.ecnc.website.dto.content.BlogPostResponse;

public interface BlogPostService {
    PagedResponse<BlogPostResponse> findAll(int page, int size);
    BlogPostResponse findById(Long id);
    BlogPostResponse findBySlug(String slug);
    BlogPostResponse create(BlogPostRequest request);
    BlogPostResponse update(Long id, BlogPostRequest request);
    void delete(Long id);
}

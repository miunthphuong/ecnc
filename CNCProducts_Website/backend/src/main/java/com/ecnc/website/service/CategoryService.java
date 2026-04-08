package com.ecnc.website.service;

import com.ecnc.website.dto.content.CategoryRequest;
import com.ecnc.website.dto.content.CategoryResponse;
import java.util.List;

public interface CategoryService {
    List<CategoryResponse> findAll();
    CategoryResponse findById(Long id);
    CategoryResponse create(CategoryRequest request);
    CategoryResponse update(Long id, CategoryRequest request);
    void delete(Long id);
}

package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.CategoryRequest;
import com.ecnc.website.dto.content.CategoryResponse;
import com.ecnc.website.entity.Category;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.CategoryMapper;
import com.ecnc.website.repository.CategoryRepository;
import com.ecnc.website.service.CategoryService;
import com.ecnc.website.util.AuditActorResolver;
import com.ecnc.website.util.SlugUtil;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAll().stream().map(categoryMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse findById(Long id) {
        return categoryMapper.toResponse(findCategory(id));
    }

    @Override
    public CategoryResponse create(CategoryRequest request) {
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, null);
        Category category = Category.builder()
            .name(request.getName())
            .slug(slug)
            .build();
        Category savedCategory = categoryRepository.save(category);
        log.info("Created category {}", savedCategory.getSlug());
        return categoryMapper.toResponse(savedCategory);
    }

    @Override
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = findCategory(id);
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, id);
        category.setName(request.getName());
        category.setSlug(slug);
        log.info("Updated category {}", category.getSlug());
        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    public void delete(Long id) {
        Category category = findCategory(id);
        category.setDeleted(true);
        category.setDeletedAt(Instant.now());
        category.setDeletedBy(AuditActorResolver.currentActor());
        categoryRepository.save(category);
        log.info("Soft deleted category {} by {}", category.getSlug(), category.getDeletedBy());
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private void ensureSlugAvailable(String slug, Long currentId) {
        categoryRepository.findBySlug(slug).ifPresent(existing -> {
            if (currentId == null || !Objects.equals(existing.getId(), currentId)) {
                throw new BadRequestException("Slug already exists");
            }
        });
    }
}

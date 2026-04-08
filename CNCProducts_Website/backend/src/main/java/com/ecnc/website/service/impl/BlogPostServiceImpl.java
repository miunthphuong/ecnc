package com.ecnc.website.service.impl;

import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.BlogPostRequest;
import com.ecnc.website.dto.content.BlogPostResponse;
import com.ecnc.website.entity.BlogPost;
import com.ecnc.website.entity.Category;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.BlogPostMapper;
import com.ecnc.website.repository.BlogPostRepository;
import com.ecnc.website.repository.CategoryRepository;
import com.ecnc.website.service.BlogPostService;
import com.ecnc.website.util.AuditActorResolver;
import com.ecnc.website.util.SlugUtil;
import java.time.Instant;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class BlogPostServiceImpl implements BlogPostService {

    private final BlogPostRepository blogPostRepository;
    private final CategoryRepository categoryRepository;
    private final BlogPostMapper blogPostMapper;

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<BlogPostResponse> findAll(int page, int size) {
        var result = blogPostRepository.findAll(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "publishedAt")));
        return PagedResponse.<BlogPostResponse>builder()
            .content(result.getContent().stream().map(blogPostMapper::toResponse).toList())
            .page(result.getNumber())
            .size(result.getSize())
            .totalElements(result.getTotalElements())
            .totalPages(result.getTotalPages())
            .build();
    }

    @Override
    @Transactional(readOnly = true)
    public BlogPostResponse findById(Long id) {
        return blogPostMapper.toResponse(findPost(id));
    }

    @Override
    @Transactional(readOnly = true)
    public BlogPostResponse findBySlug(String slug) {
        return blogPostMapper.toResponse(blogPostRepository.findBySlug(SlugUtil.normalize(slug))
            .orElseThrow(() -> new ResourceNotFoundException("Blog post not found")));
    }

    @Override
    public BlogPostResponse create(BlogPostRequest request) {
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, null);
        Category category = findCategory(request.getCategoryId());
        BlogPost post = BlogPost.builder()
            .title(request.getTitle())
            .slug(slug)
            .excerpt(request.getExcerpt())
            .content(request.getContent())
            .coverImageUrl(request.getCoverImageUrl())
            .metaTitle(request.getMetaTitle())
            .metaDescription(request.getMetaDescription())
            .publishedAt(request.getPublishedAt())
            .category(category)
            .build();
        BlogPost savedPost = blogPostRepository.save(post);
        log.info("Created blog post {}", savedPost.getSlug());
        return blogPostMapper.toResponse(savedPost);
    }

    @Override
    public BlogPostResponse update(Long id, BlogPostRequest request) {
        BlogPost post = findPost(id);
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, id);
        post.setTitle(request.getTitle());
        post.setSlug(slug);
        post.setExcerpt(request.getExcerpt());
        post.setContent(request.getContent());
        post.setCoverImageUrl(request.getCoverImageUrl());
        post.setMetaTitle(request.getMetaTitle());
        post.setMetaDescription(request.getMetaDescription());
        post.setPublishedAt(request.getPublishedAt());
        post.setCategory(findCategory(request.getCategoryId()));
        log.info("Updated blog post {}", post.getSlug());
        return blogPostMapper.toResponse(blogPostRepository.save(post));
    }

    @Override
    public void delete(Long id) {
        BlogPost post = findPost(id);
        post.setDeleted(true);
        post.setDeletedAt(Instant.now());
        post.setDeletedBy(AuditActorResolver.currentActor());
        blogPostRepository.save(post);
        log.info("Soft deleted blog post {} by {}", post.getSlug(), post.getDeletedBy());
    }

    private BlogPost findPost(Long id) {
        return blogPostRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Blog post not found"));
    }

    private Category findCategory(Long categoryId) {
        return categoryRepository.findById(categoryId)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private void ensureSlugAvailable(String slug, Long currentId) {
        blogPostRepository.findBySlug(slug).ifPresent(existing -> {
            if (currentId == null || !Objects.equals(existing.getId(), currentId)) {
                throw new BadRequestException("Slug already exists");
            }
        });
    }
}

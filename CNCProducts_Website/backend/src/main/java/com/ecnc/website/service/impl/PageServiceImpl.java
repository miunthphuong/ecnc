package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.PageRequest;
import com.ecnc.website.dto.content.PageResponse;
import com.ecnc.website.entity.NavigationSection;
import com.ecnc.website.entity.Page;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.PageMapper;
import com.ecnc.website.repository.PageRepository;
import com.ecnc.website.service.PageService;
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
public class PageServiceImpl implements PageService {

    private final PageRepository pageRepository;
    private final PageMapper pageMapper;

    @Override
    @Transactional(readOnly = true)
    public List<PageResponse> findAll() {
        return pageRepository.findAll().stream().map(pageMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PageResponse> findNavigationPages(NavigationSection navigationSection) {
        return pageRepository.findAllByNavigationSectionAndShowInNavigationTrueOrderByNavigationOrderAscTitleAsc(navigationSection)
            .stream()
            .map(pageMapper::toResponse)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse findById(Long id) {
        return pageMapper.toResponse(findPage(id));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse findBySlug(String slug) {
        return pageMapper.toResponse(pageRepository.findBySlug(SlugUtil.normalize(slug))
            .orElseThrow(() -> new ResourceNotFoundException("Page not found")));
    }

    @Override
    public PageResponse create(PageRequest request) {
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, null);
        Page page = Page.builder()
            .title(request.getTitle())
            .slug(slug)
            .content(request.getContent())
            .metaTitle(request.getMetaTitle())
            .metaDescription(request.getMetaDescription())
            .heroImageUrl(request.getHeroImageUrl())
            .navigationSection(resolveNavigationSection(request.getNavigationSection()))
            .showInNavigation(Boolean.TRUE.equals(request.getShowInNavigation()))
            .navigationOrder(resolveNavigationOrder(request.getNavigationOrder()))
            .build();
        Page savedPage = pageRepository.save(page);
        log.info("Created page {}", savedPage.getSlug());
        return pageMapper.toResponse(savedPage);
    }

    @Override
    public PageResponse update(Long id, PageRequest request) {
        Page page = findPage(id);
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, id);
        page.setTitle(request.getTitle());
        page.setSlug(slug);
        page.setContent(request.getContent());
        page.setMetaTitle(request.getMetaTitle());
        page.setMetaDescription(request.getMetaDescription());
        page.setHeroImageUrl(request.getHeroImageUrl());
        page.setNavigationSection(resolveNavigationSection(request.getNavigationSection()));
        page.setShowInNavigation(Boolean.TRUE.equals(request.getShowInNavigation()));
        page.setNavigationOrder(resolveNavigationOrder(request.getNavigationOrder()));
        log.info("Updated page {}", page.getSlug());
        return pageMapper.toResponse(pageRepository.save(page));
    }

    @Override
    public void delete(Long id) {
        Page page = findPage(id);
        page.setDeleted(true);
        page.setDeletedAt(Instant.now());
        page.setDeletedBy(AuditActorResolver.currentActor());
        pageRepository.save(page);
        log.info("Soft deleted page {} by {}", page.getSlug(), page.getDeletedBy());
    }

    private Page findPage(Long id) {
        return pageRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Page not found"));
    }

    private void ensureSlugAvailable(String slug, Long currentId) {
        pageRepository.findBySlug(slug).ifPresent(existing -> {
            if (currentId == null || !Objects.equals(existing.getId(), currentId)) {
                throw new BadRequestException("Slug already exists");
            }
        });
    }

    private NavigationSection resolveNavigationSection(NavigationSection navigationSection) {
        return navigationSection == null ? NavigationSection.NONE : navigationSection;
    }

    private Integer resolveNavigationOrder(Integer navigationOrder) {
        return navigationOrder == null ? 0 : navigationOrder;
    }
}

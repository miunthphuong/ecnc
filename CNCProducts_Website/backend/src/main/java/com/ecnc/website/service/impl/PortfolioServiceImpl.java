package com.ecnc.website.service.impl;

import com.ecnc.website.dto.common.PagedResponse;
import com.ecnc.website.dto.content.PortfolioImageRequest;
import com.ecnc.website.dto.content.PortfolioRequest;
import com.ecnc.website.dto.content.PortfolioResponse;
import com.ecnc.website.entity.Portfolio;
import com.ecnc.website.entity.PortfolioImage;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.PortfolioMapper;
import com.ecnc.website.repository.PortfolioRepository;
import com.ecnc.website.service.PortfolioService;
import com.ecnc.website.util.AuditActorResolver;
import com.ecnc.website.util.SlugUtil;
import java.time.Instant;
import java.util.List;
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
public class PortfolioServiceImpl implements PortfolioService {

    private final PortfolioRepository portfolioRepository;
    private final PortfolioMapper portfolioMapper;

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<PortfolioResponse> findAll(int page, int size) {
        var result = portfolioRepository.findAll(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return PagedResponse.<PortfolioResponse>builder()
            .content(result.getContent().stream().map(portfolioMapper::toResponse).toList())
            .page(result.getNumber())
            .size(result.getSize())
            .totalElements(result.getTotalElements())
            .totalPages(result.getTotalPages())
            .build();
    }

    @Override
    @Transactional(readOnly = true)
    public PortfolioResponse findById(Long id) {
        return portfolioMapper.toResponse(findPortfolio(id));
    }

    @Override
    @Transactional(readOnly = true)
    public PortfolioResponse findBySlug(String slug) {
        return portfolioMapper.toResponse(portfolioRepository.findBySlug(SlugUtil.normalize(slug))
            .orElseThrow(() -> new ResourceNotFoundException("Portfolio item not found")));
    }

    @Override
    public PortfolioResponse create(PortfolioRequest request) {
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, null);
        Portfolio portfolio = Portfolio.builder()
            .title(request.getTitle())
            .slug(slug)
            .description(request.getDescription())
            .challengeSummary(request.getChallengeSummary())
            .solutionSummary(request.getSolutionSummary())
            .coverImageUrl(request.getCoverImageUrl())
            .metaTitle(request.getMetaTitle())
            .metaDescription(request.getMetaDescription())
            .build();
        syncImages(portfolio, request.getImages());
        Portfolio savedPortfolio = portfolioRepository.save(portfolio);
        log.info("Created portfolio {}", savedPortfolio.getSlug());
        return portfolioMapper.toResponse(savedPortfolio);
    }

    @Override
    public PortfolioResponse update(Long id, PortfolioRequest request) {
        Portfolio portfolio = findPortfolio(id);
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, id);
        portfolio.setTitle(request.getTitle());
        portfolio.setSlug(slug);
        portfolio.setDescription(request.getDescription());
        portfolio.setChallengeSummary(request.getChallengeSummary());
        portfolio.setSolutionSummary(request.getSolutionSummary());
        portfolio.setCoverImageUrl(request.getCoverImageUrl());
        portfolio.setMetaTitle(request.getMetaTitle());
        portfolio.setMetaDescription(request.getMetaDescription());
        syncImages(portfolio, request.getImages());
        log.info("Updated portfolio {}", portfolio.getSlug());
        return portfolioMapper.toResponse(portfolioRepository.save(portfolio));
    }

    @Override
    public void delete(Long id) {
        Portfolio portfolio = findPortfolio(id);
        portfolio.setDeleted(true);
        portfolio.setDeletedAt(Instant.now());
        portfolio.setDeletedBy(AuditActorResolver.currentActor());
        portfolioRepository.save(portfolio);
        log.info("Soft deleted portfolio {} by {}", portfolio.getSlug(), portfolio.getDeletedBy());
    }

    private Portfolio findPortfolio(Long id) {
        return portfolioRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Portfolio item not found"));
    }

    private void ensureSlugAvailable(String slug, Long currentId) {
        portfolioRepository.findBySlug(slug).ifPresent(existing -> {
            if (currentId == null || !Objects.equals(existing.getId(), currentId)) {
                throw new BadRequestException("Slug already exists");
            }
        });
    }

    private void syncImages(Portfolio portfolio, List<PortfolioImageRequest> imageRequests) {
        portfolio.getImages().clear();
        if (imageRequests == null) {
            return;
        }
        imageRequests.stream()
            .map(request -> mapImage(portfolio, request))
            .forEach(portfolio.getImages()::add);
    }

    private PortfolioImage mapImage(Portfolio portfolio, PortfolioImageRequest request) {
        return PortfolioImage.builder()
            .imageUrl(request.getImageUrl())
            .altText(request.getAltText())
            .portfolio(portfolio)
            .build();
    }
}

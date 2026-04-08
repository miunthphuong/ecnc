package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.ServiceRequest;
import com.ecnc.website.dto.content.ServiceResponse;
import com.ecnc.website.entity.ServiceEntity;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.ServiceMapper;
import com.ecnc.website.repository.ServiceRepository;
import com.ecnc.website.service.ServiceCatalogService;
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
public class ServiceCatalogServiceImpl implements ServiceCatalogService {

    private final ServiceRepository serviceRepository;
    private final ServiceMapper serviceMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ServiceResponse> findAll() {
        return serviceRepository.findAll().stream().map(serviceMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServiceResponse> findNavigationServices() {
        return serviceRepository.findAllByShowInNavigationTrueOrderByNavigationOrderAscTitleAsc()
            .stream()
            .map(serviceMapper::toResponse)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ServiceResponse findById(Long id) {
        return serviceMapper.toResponse(findEntity(id));
    }

    @Override
    @Transactional(readOnly = true)
    public ServiceResponse findBySlug(String slug) {
        return serviceMapper.toResponse(serviceRepository.findBySlug(SlugUtil.normalize(slug))
            .orElseThrow(() -> new ResourceNotFoundException("Service not found")));
    }

    @Override
    public ServiceResponse create(ServiceRequest request) {
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, null);
        ServiceEntity entity = ServiceEntity.builder()
            .title(request.getTitle())
            .slug(slug)
            .shortDescription(request.getShortDescription())
            .description(request.getDescription())
            .metaTitle(request.getMetaTitle())
            .metaDescription(request.getMetaDescription())
            .imageUrl(request.getImageUrl())
            .showInNavigation(Boolean.TRUE.equals(request.getShowInNavigation()))
            .navigationOrder(resolveNavigationOrder(request.getNavigationOrder()))
            .build();
        ServiceEntity savedEntity = serviceRepository.save(entity);
        log.info("Created service {}", savedEntity.getSlug());
        return serviceMapper.toResponse(savedEntity);
    }

    @Override
    public ServiceResponse update(Long id, ServiceRequest request) {
        ServiceEntity entity = findEntity(id);
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, id);
        entity.setTitle(request.getTitle());
        entity.setSlug(slug);
        entity.setShortDescription(request.getShortDescription());
        entity.setDescription(request.getDescription());
        entity.setMetaTitle(request.getMetaTitle());
        entity.setMetaDescription(request.getMetaDescription());
        entity.setImageUrl(request.getImageUrl());
        entity.setShowInNavigation(Boolean.TRUE.equals(request.getShowInNavigation()));
        entity.setNavigationOrder(resolveNavigationOrder(request.getNavigationOrder()));
        log.info("Updated service {}", entity.getSlug());
        return serviceMapper.toResponse(serviceRepository.save(entity));
    }

    @Override
    public void delete(Long id) {
        ServiceEntity entity = findEntity(id);
        entity.setDeleted(true);
        entity.setDeletedAt(Instant.now());
        entity.setDeletedBy(AuditActorResolver.currentActor());
        serviceRepository.save(entity);
        log.info("Soft deleted service {} by {}", entity.getSlug(), entity.getDeletedBy());
    }

    private ServiceEntity findEntity(Long id) {
        return serviceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));
    }

    private void ensureSlugAvailable(String slug, Long currentId) {
        serviceRepository.findBySlug(slug).ifPresent(existing -> {
            if (currentId == null || !Objects.equals(existing.getId(), currentId)) {
                throw new BadRequestException("Slug already exists");
            }
        });
    }

    private Integer resolveNavigationOrder(Integer navigationOrder) {
        return navigationOrder == null ? 0 : navigationOrder;
    }
}

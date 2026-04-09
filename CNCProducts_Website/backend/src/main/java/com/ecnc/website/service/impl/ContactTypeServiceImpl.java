package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.ContactTypeRequest;
import com.ecnc.website.dto.content.ContactTypeResponse;
import com.ecnc.website.entity.ContactType;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.repository.ContactTypeRepository;
import com.ecnc.website.service.ContactTypeService;
import com.ecnc.website.util.AuditActorResolver;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ContactTypeServiceImpl implements ContactTypeService {

    private final ContactTypeRepository repository;

    @Override
    @Transactional(readOnly = true)
    public List<ContactTypeResponse> findAll() {
        return repository.findAllByDeletedFalseOrderByDisplayOrderAscNameAsc().stream()
            .map(this::toResponse)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContactTypeResponse> findActive() {
        return repository.findAllByDeletedFalseAndActiveTrueOrderByDisplayOrderAscNameAsc().stream()
            .map(this::toResponse)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ContactTypeResponse findById(Long id) {
        return toResponse(findType(id));
    }

    @Override
    public ContactTypeResponse create(ContactTypeRequest request) {
        String code = request.getCode().trim().toUpperCase();
        if (repository.existsByCode(code)) {
            throw new BadRequestException("Contact type code '" + code + "' already exists");
        }
        ContactType type = ContactType.builder()
            .name(request.getName().trim())
            .code(code)
            .description(trimToNull(request.getDescription()))
            .displayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0)
            .build();
        type.setActive(request.isActive());
        ContactType saved = repository.save(type);
        log.info("Created contact type: {}", saved.getCode());
        return toResponse(saved);
    }

    @Override
    public ContactTypeResponse update(Long id, ContactTypeRequest request) {
        ContactType type = findType(id);
        String code = request.getCode().trim().toUpperCase();
        if (repository.existsByCodeAndIdNot(code, id)) {
            throw new BadRequestException("Contact type code '" + code + "' already exists");
        }
        type.setName(request.getName().trim());
        type.setCode(code);
        type.setDescription(trimToNull(request.getDescription()));
        type.setActive(request.isActive());
        type.setDisplayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 0);
        ContactType saved = repository.save(type);
        log.info("Updated contact type: {}", saved.getCode());
        return toResponse(saved);
    }

    @Override
    public void delete(Long id) {
        ContactType type = findType(id);
        type.setDeleted(true);
        type.setDeletedAt(Instant.now());
        type.setDeletedBy(AuditActorResolver.currentActor());
        repository.save(type);
        log.info("Soft deleted contact type: {} by {}", type.getCode(), type.getDeletedBy());
    }

    private ContactType findType(Long id) {
        return repository.findById(id)
            .filter(t -> !t.isDeleted())
            .orElseThrow(() -> new ResourceNotFoundException("Contact type not found"));
    }

    private ContactTypeResponse toResponse(ContactType type) {
        return ContactTypeResponse.builder()
            .id(type.getId())
            .name(type.getName())
            .code(type.getCode())
            .description(type.getDescription())
            .active(type.isActive())
            .displayOrder(type.getDisplayOrder())
            .createdAt(type.getCreatedAt())
            .updatedAt(type.getUpdatedAt())
            .build();
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}

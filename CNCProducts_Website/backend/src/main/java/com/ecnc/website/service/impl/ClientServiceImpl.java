package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.ClientRequest;
import com.ecnc.website.dto.content.ClientResponse;
import com.ecnc.website.entity.Client;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.ClientMapper;
import com.ecnc.website.repository.ClientRepository;
import com.ecnc.website.service.ClientService;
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
public class ClientServiceImpl implements ClientService {

    private final ClientRepository clientRepository;
    private final ClientMapper clientMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ClientResponse> findAll() {
        return clientRepository.findAll().stream().map(clientMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ClientResponse findById(Long id) {
        return clientMapper.toResponse(findClient(id));
    }

    @Override
    public ClientResponse create(ClientRequest request) {
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, null);
        Client client = Client.builder()
            .name(request.getName())
            .slug(slug)
            .logoUrl(request.getLogoUrl())
            .websiteUrl(request.getWebsiteUrl())
            .summary(request.getSummary())
            .build();
        Client savedClient = clientRepository.save(client);
        log.info("Created client {}", savedClient.getSlug());
        return clientMapper.toResponse(savedClient);
    }

    @Override
    public ClientResponse update(Long id, ClientRequest request) {
        Client client = findClient(id);
        String slug = SlugUtil.normalize(request.getSlug());
        ensureSlugAvailable(slug, id);
        client.setName(request.getName());
        client.setSlug(slug);
        client.setLogoUrl(request.getLogoUrl());
        client.setWebsiteUrl(request.getWebsiteUrl());
        client.setSummary(request.getSummary());
        log.info("Updated client {}", client.getSlug());
        return clientMapper.toResponse(clientRepository.save(client));
    }

    @Override
    public void delete(Long id) {
        Client client = findClient(id);
        client.setDeleted(true);
        client.setDeletedAt(Instant.now());
        client.setDeletedBy(AuditActorResolver.currentActor());
        clientRepository.save(client);
        log.info("Soft deleted client {} by {}", client.getSlug(), client.getDeletedBy());
    }

    private Client findClient(Long id) {
        return clientRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Client not found"));
    }

    private void ensureSlugAvailable(String slug, Long currentId) {
        clientRepository.findBySlug(slug).ifPresent(existing -> {
            if (currentId == null || !Objects.equals(existing.getId(), currentId)) {
                throw new BadRequestException("Slug already exists");
            }
        });
    }
}

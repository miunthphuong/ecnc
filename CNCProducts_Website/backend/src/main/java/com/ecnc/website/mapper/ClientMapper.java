package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.ClientResponse;
import com.ecnc.website.entity.Client;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ClientMapper {

    default ClientResponse toResponse(Client entity) {
        if (entity == null) {
            return null;
        }
        return ClientResponse.builder()
            .id(entity.getId())
            .name(entity.getName())
            .slug(entity.getSlug())
            .logoUrl(entity.getLogoUrl())
            .websiteUrl(entity.getWebsiteUrl())
            .summary(entity.getSummary())
            .active(entity.isActive())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

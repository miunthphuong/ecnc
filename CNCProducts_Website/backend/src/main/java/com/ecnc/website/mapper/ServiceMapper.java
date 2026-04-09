package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.ServiceResponse;
import com.ecnc.website.entity.ServiceEntity;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ServiceMapper {

    default ServiceResponse toResponse(ServiceEntity entity) {
        if (entity == null) {
            return null;
        }
        return ServiceResponse.builder()
            .id(entity.getId())
            .title(entity.getTitle())
            .slug(entity.getSlug())
            .shortDescription(entity.getShortDescription())
            .description(entity.getDescription())
            .metaTitle(entity.getMetaTitle())
            .metaDescription(entity.getMetaDescription())
            .imageUrl(entity.getImageUrl())
            .showInNavigation(entity.isShowInNavigation())
            .navigationOrder(entity.getNavigationOrder())
            .active(entity.isActive())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.PageResponse;
import com.ecnc.website.entity.Page;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PageMapper {

    default PageResponse toResponse(Page entity) {
        if (entity == null) {
            return null;
        }
        return PageResponse.builder()
            .id(entity.getId())
            .title(entity.getTitle())
            .slug(entity.getSlug())
            .content(entity.getContent())
            .metaTitle(entity.getMetaTitle())
            .metaDescription(entity.getMetaDescription())
            .heroImageUrl(entity.getHeroImageUrl())
            .navigationSection(entity.getNavigationSection())
            .showInNavigation(entity.isShowInNavigation())
            .navigationOrder(entity.getNavigationOrder())
            .active(entity.isActive())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

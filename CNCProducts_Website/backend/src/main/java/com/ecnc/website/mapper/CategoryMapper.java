package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.CategoryResponse;
import com.ecnc.website.entity.Category;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CategoryMapper {

    default CategoryResponse toResponse(Category entity) {
        if (entity == null) {
            return null;
        }
        return CategoryResponse.builder()
            .id(entity.getId())
            .name(entity.getName())
            .slug(entity.getSlug())
            .active(entity.isActive())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

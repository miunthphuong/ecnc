package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.BlogPostResponse;
import com.ecnc.website.entity.BlogPost;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface BlogPostMapper {

    default BlogPostResponse toResponse(BlogPost entity) {
        if (entity == null) {
            return null;
        }
        return BlogPostResponse.builder()
            .id(entity.getId())
            .title(entity.getTitle())
            .slug(entity.getSlug())
            .excerpt(entity.getExcerpt())
            .content(entity.getContent())
            .coverImageUrl(entity.getCoverImageUrl())
            .metaTitle(entity.getMetaTitle())
            .metaDescription(entity.getMetaDescription())
            .publishedAt(entity.getPublishedAt())
            .categoryId(entity.getCategory() != null ? entity.getCategory().getId() : null)
            .categoryName(entity.getCategory() != null ? entity.getCategory().getName() : null)
            .categorySlug(entity.getCategory() != null ? entity.getCategory().getSlug() : null)
            .active(entity.isActive())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

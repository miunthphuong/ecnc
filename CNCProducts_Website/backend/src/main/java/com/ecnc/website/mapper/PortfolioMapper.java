package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.PortfolioImageResponse;
import com.ecnc.website.dto.content.PortfolioResponse;
import com.ecnc.website.entity.Portfolio;
import com.ecnc.website.entity.PortfolioImage;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PortfolioMapper {

    default PortfolioResponse toResponse(Portfolio entity) {
        if (entity == null) {
            return null;
        }
        return PortfolioResponse.builder()
            .id(entity.getId())
            .title(entity.getTitle())
            .slug(entity.getSlug())
            .description(entity.getDescription())
            .challengeSummary(entity.getChallengeSummary())
            .solutionSummary(entity.getSolutionSummary())
            .coverImageUrl(entity.getCoverImageUrl())
            .metaTitle(entity.getMetaTitle())
            .metaDescription(entity.getMetaDescription())
            .images(entity.getImages().stream().map(this::toResponse).toList())
            .active(entity.isActive())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }

    default PortfolioImageResponse toResponse(PortfolioImage entity) {
        if (entity == null) {
            return null;
        }
        return PortfolioImageResponse.builder()
            .id(entity.getId())
            .imageUrl(entity.getImageUrl())
            .altText(entity.getAltText())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

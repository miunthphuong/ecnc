package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.QAResponse;
import com.ecnc.website.entity.QA;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface QAMapper {

    default QAResponse toResponse(QA entity) {
        if (entity == null) {
            return null;
        }
        return QAResponse.builder()
            .id(entity.getId())
            .question(entity.getQuestion())
            .answer(entity.getAnswer())
            .displayOrder(entity.getDisplayOrder())
            .active(entity.isActive())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.ContactResponse;
import com.ecnc.website.entity.Contact;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ContactMapper {

    default ContactResponse toResponse(Contact entity) {
        if (entity == null) {
            return null;
        }
        return ContactResponse.builder()
            .id(entity.getId())
            .email(entity.getEmail())
            .phone(entity.getPhone())
            .address(entity.getAddress())
            .mapEmbedUrl(entity.getMapEmbedUrl())
            .workingHours(entity.getWorkingHours())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.UserResponse;
import com.ecnc.website.entity.User;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {

    default UserResponse toResponse(User entity) {
        if (entity == null) {
            return null;
        }
        return UserResponse.builder()
            .id(entity.getId())
            .username(entity.getUsername())
            .role(entity.getRole())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

package com.ecnc.website.mapper;

import com.ecnc.website.dto.content.CustomerResponse;
import com.ecnc.website.entity.Customer;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CustomerMapper {

    default CustomerResponse toResponse(Customer entity) {
        if (entity == null) {
            return null;
        }
        return CustomerResponse.builder()
            .id(entity.getId())
            .name(entity.getName())
            .email(entity.getEmail())
            .company(entity.getCompany())
            .phone(entity.getPhone())
            .inquiryType(entity.getInquiryType())
            .lastSubject(entity.getLastSubject())
            .createdAt(entity.getCreatedAt())
            .updatedAt(entity.getUpdatedAt())
            .build();
    }
}

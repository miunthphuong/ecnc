package com.ecnc.website.dto.content;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CustomerResponse {

    private final Long id;
    private final String name;
    private final String email;
    private final String company;
    private final String phone;
    private final boolean active;
    private final Instant createdAt;
    private final Instant updatedAt;
}

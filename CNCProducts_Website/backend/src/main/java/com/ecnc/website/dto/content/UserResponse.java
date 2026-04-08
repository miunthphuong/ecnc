package com.ecnc.website.dto.content;

import com.ecnc.website.entity.Role;
import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserResponse {

    private final Long id;
    private final String username;
    private final Role role;
    private final Instant createdAt;
    private final Instant updatedAt;
}

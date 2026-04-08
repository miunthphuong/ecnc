package com.ecnc.website.dto.auth;

import com.ecnc.website.entity.Role;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class LoginResponse {

    private final String token;
    private final String username;
    private final Role role;
}

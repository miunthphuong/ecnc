package com.ecnc.website.dto.content;

import com.ecnc.website.entity.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserRequest {

    @NotBlank
    @Size(max = 100)
    private String username;

    @Size(min = 8, max = 120)
    private String password;

    @NotNull
    private Role role;
}

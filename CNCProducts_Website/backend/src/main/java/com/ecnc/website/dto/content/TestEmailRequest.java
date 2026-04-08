package com.ecnc.website.dto.content;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TestEmailRequest {

    @NotBlank
    @Email
    @Size(max = 255)
    private String to;
}
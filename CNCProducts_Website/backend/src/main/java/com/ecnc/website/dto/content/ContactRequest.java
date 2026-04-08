package com.ecnc.website.dto.content;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ContactRequest {

    @Email
    @NotBlank
    @Size(max = 255)
    private String email;

    @NotBlank
    @Size(max = 80)
    private String phone;

    @NotBlank
    @Size(max = 255)
    private String address;

    @Size(max = 255)
    private String mapEmbedUrl;

    @Size(max = 255)
    private String workingHours;
}

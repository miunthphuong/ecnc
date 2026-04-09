package com.ecnc.website.dto.content;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ContactSubmissionRequest {

    @NotBlank
    @Size(max = 120)
    private String name;

    @Email
    @NotBlank
    @Size(max = 255)
    private String email;

    @Size(max = 120)
    private String company;

    @Size(max = 80)
    private String phone;

    @Size(max = 255)
    private String subject;

    @NotBlank
    @Size(max = 5000)
    private String message;

    @NotBlank
    @Size(max = 80)
    @Pattern(regexp = "^[A-Z0-9_]+$", message = "Invalid inquiry type code")
    private String inquiryType;

    @Size(max = 80)
    @Pattern(regexp = "^[A-Z0-9_]+$", message = "Invalid preferred call time code")
    private String preferredCallTime;
}

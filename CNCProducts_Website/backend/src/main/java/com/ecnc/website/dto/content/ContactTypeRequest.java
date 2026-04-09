package com.ecnc.website.dto.content;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ContactTypeRequest {

    @NotBlank
    @Size(max = 120)
    private String name;

    @NotBlank
    @Size(max = 80)
    @Pattern(regexp = "^[A-Z0-9_]+$", message = "Code must be uppercase letters, digits, and underscores only")
    private String code;

    @Size(max = 255)
    private String description;

    private boolean active = true;

    private Integer displayOrder = 0;
}

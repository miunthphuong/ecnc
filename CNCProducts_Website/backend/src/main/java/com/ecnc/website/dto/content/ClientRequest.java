package com.ecnc.website.dto.content;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ClientRequest {

    @NotBlank
    @Size(max = 180)
    private String name;

    @NotBlank
    @Size(max = 180)
    private String slug;

    @Size(max = 255)
    private String logoUrl;

    @Size(max = 255)
    private String websiteUrl;

    @Size(max = 500)
    private String summary;
}

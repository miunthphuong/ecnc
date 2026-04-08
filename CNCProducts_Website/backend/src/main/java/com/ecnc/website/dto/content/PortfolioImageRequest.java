package com.ecnc.website.dto.content;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PortfolioImageRequest {

    @NotBlank
    @Size(max = 255)
    private String imageUrl;

    @Size(max = 255)
    private String altText;
}

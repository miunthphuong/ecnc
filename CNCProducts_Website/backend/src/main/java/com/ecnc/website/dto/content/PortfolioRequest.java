package com.ecnc.website.dto.content;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PortfolioRequest {

    @NotBlank
    @Size(max = 220)
    private String title;

    @NotBlank
    @Size(max = 220)
    private String slug;

    @NotBlank
    private String description;

    @Size(max = 500)
    private String challengeSummary;

    @Size(max = 500)
    private String solutionSummary;

    @Size(max = 255)
    private String coverImageUrl;

    @Size(max = 255)
    private String metaTitle;

    @Size(max = 500)
    private String metaDescription;

    @Valid
    private List<PortfolioImageRequest> images = new ArrayList<>();
}

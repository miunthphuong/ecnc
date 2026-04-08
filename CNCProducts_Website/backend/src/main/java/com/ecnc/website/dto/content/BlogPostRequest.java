package com.ecnc.website.dto.content;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BlogPostRequest {

    @NotBlank
    @Size(max = 220)
    private String title;

    @NotBlank
    @Size(max = 220)
    private String slug;

    @NotBlank
    @Size(max = 500)
    private String excerpt;

    @NotBlank
    private String content;

    @Size(max = 255)
    private String coverImageUrl;

    @Size(max = 255)
    private String metaTitle;

    @Size(max = 500)
    private String metaDescription;

    @NotNull
    private Instant publishedAt;

    @NotNull
    private Long categoryId;
}

package com.ecnc.website.dto.content;

import com.ecnc.website.entity.NavigationSection;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PageRequest {

    @NotBlank
    @Size(max = 200)
    private String title;

    @NotBlank
    @Size(max = 200)
    private String slug;

    @NotBlank
    private String content;

    @Size(max = 255)
    private String metaTitle;

    @Size(max = 500)
    private String metaDescription;

    @Size(max = 255)
    private String heroImageUrl;

    private NavigationSection navigationSection;

    private Boolean showInNavigation;

    private Integer navigationOrder;
}
